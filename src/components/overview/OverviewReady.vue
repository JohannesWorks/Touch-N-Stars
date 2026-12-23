<template>
  <section class="tns-card flex flex-col gap-2">
    <!-- While the profile loads nobody knows whether the rig is ready -->
    <div v-if="store.profileStatus !== 'loading'" class="flex items-center gap-2.5">
      <span
        class="tns-dot w-3! h-3! shrink-0"
        :class="rows.length ? 'bg-status-warn' : 'bg-status-ok'"
      ></span>
      <h1 class="min-w-0 flex-1 text-lg font-bold leading-tight text-content">
        {{ $t(`components.overview.${titleKey}`) }}
      </h1>
      <span v-if="darkText" class="shrink-0 text-sm text-content-muted">{{ darkText }}</span>
    </div>

    <p v-else class="flex items-center gap-2 text-sm text-content-muted" role="status">
      <Spinner size="sm" />{{ $t('components.deviceProfile.loading') }}
    </p>
    <ul v-if="store.profileStatus !== 'loading'" class="flex flex-col gap-1">
      <li
        v-for="row in rows"
        :key="row.key"
        class="flex min-h-touch items-center gap-x-2.5 gap-y-2 text-sm text-content"
        :class="row.key === 'devices' ? 'flex-wrap' : ''"
      >
        <span class="tns-dot shrink-0 bg-status-warn"></span>
        <span class="min-w-0 flex-1 break-words">{{ row.text }}</span>
        <SimpleActionButton
          v-if="row.action"
          :action="row.action"
          :class="row.key === 'devices' ? 'w-full' : 'shrink-0'"
        />
      </li>
      <li v-if="!rows.length" class="text-sm text-content-muted">
        {{ $t('components.overview.allConnected') }}
      </li>
    </ul>
  </section>

  <section class="tns-card flex flex-col gap-1">
    <h2 class="tns-section-title">{{ $t('components.sequence.title') }}</h2>
    <p v-if="!hasSequence" class="text-sm text-content-muted">
      {{ $t('components.overview.noSteps') }}
    </p>
    <template v-else>
      <p v-if="targets.length" class="font-bold text-content break-words">
        {{ targets.join(', ') }}
      </p>
      <p v-if="timeLeft?.seconds" class="text-sm text-content-muted">
        {{
          $t(
            timeLeft.atMost ? 'components.overview.takesAtMost' : 'components.overview.takesAbout',
            {
              time: formatDuration(timeLeft.seconds),
            }
          )
        }}
      </p>
      <p v-else class="text-sm text-content-muted">{{ $t('components.overview.openEnd') }}</p>
    </template>
  </section>
</template>

<script setup>
import { computed, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { apiStore } from '@/store/store';
import { useCameraStore } from '@/store/cameraStore';
import { useSequenceV2Store } from '@/store/sequenceV2Store';
import Spinner from '@/components/helpers/Spinner.vue';
import SimpleActionButton from '@/components/simpleMode/SimpleActionButton.vue';
import { useConnectAction } from '@/composables/useConnectAction';
import { useEquipmentConnection } from '@/composables/useEquipmentConnection';
import { isBackendRefusal, toastBackendError } from '@/utils/backendErrors';
import { slotForApiName, slotNameKey } from '@/utils/deviceSlots';
import { sequencePreflight } from '@/utils/rigChecks';
import { formatClock, formatDuration } from '@/utils/sequenceSimple';
import { darkFrom, siteFromProfile } from '@/utils/planLimits';
import { NIGHT_SUN_ALT_DEG } from '@/utils/tonightPicks';

const props = defineProps({
  hasSequence: { type: Boolean, required: true },
  /** Names of the targets still to come */
  targets: { type: Array, required: true },
  /** sequenceTimeLeft() */
  timeLeft: { type: Object, default: null },
  nowMs: { type: Number, required: true },
  /** "Connect" is the main action of the page and shown there */
  connectLeads: { type: Boolean, default: false },
});

const { t } = useI18n();
const store = apiStore();
const cameraStore = useCameraStore();
const sequenceV2Store = useSequenceV2Store();
const { equipmentToConnect, isDeviceConnected } = useEquipmentConnection();
const connectAction = useConnectAction();

const missing = computed(() =>
  equipmentToConnect.value.filter(({ apiName }) => !isDeviceConnected(apiName))
);

const busy = reactive({ cool: false });
// The profile's temperature and ramp, as on the camera page
const coolAction = computed(() => {
  const temp = Number(cameraStore.targetTemp ?? NaN);
  if (!Number.isFinite(temp)) return { label: t('nav.camera'), to: '/camera' };
  return {
    label: t('components.simpleMode.steps.cool.start', { temp }),
    busy: busy.cool,
    run: async () => {
      busy.cool = true;
      try {
        const response = await cameraStore.startCooling(
          temp,
          store.profileInfo?.CameraSettings?.CoolingDuration
        );
        if (isBackendRefusal(response)) {
          toastBackendError(response, 'components.simpleMode.steps.cool.failed');
        }
      } finally {
        busy.cool = false;
      }
    },
  };
});

const MOUNT_LINK = computed(() => ({ label: t('nav.mount'), to: '/mount' }));
const ROW_ACTIONS = computed(() => ({
  mountParked: MOUNT_LINK.value,
  mountNotTracking: MOUNT_LINK.value,
  coolerOff: coolAction.value,
}));
// Told by the row of the missing devices
const DEVICE_WARNINGS = {
  mountNotConnected: 'mount',
  cameraNotConnected: 'camera',
  guiderNotConnected: 'guider',
};

// The same checks as before the start, so nothing new comes up when "Start" is tapped
const rows = computed(() => {
  if (store.profileStatus === 'loading') return [];
  const list = [];
  // No device is known then, which does not mean that none is set up
  if (store.profileStatus === 'error') {
    list.push({
      key: 'devices',
      text: t('components.deviceProfile.failed'),
      action: props.connectLeads ? null : connectAction.value,
    });
  } else if (missing.value.length || equipmentToConnect.value.length === 0) {
    list.push({
      key: 'devices',
      text: equipmentToConnect.value.length
        ? t('components.overview.devicesMissing', {
            names: missing.value
              .map(({ apiName }) => t(slotNameKey(slotForApiName(apiName).apiAction)))
              .join(', '),
          })
        : t('components.simpleMode.rig.empty'),
      action: props.connectLeads ? null : connectAction.value,
    });
  }
  const missingNames = missing.value.map(({ apiName }) => apiName);
  const { mountInfo, cameraInfo, guiderInfo, safetyInfo } = store;
  const tree = store.sequenceEditorAvailable ? sequenceV2Store.data : [];
  for (const { key, params } of sequencePreflight(
    { mountInfo, cameraInfo, guiderInfo, safetyInfo },
    tree,
    null
  )) {
    if (missingNames.includes(DEVICE_WARNINGS[key])) continue;
    list.push({
      key,
      text: t(`components.rigChecks.${key}`, params),
      action: ROW_ACTIONS.value[key] ?? null,
    });
  }
  return list;
});

// An empty sequence cannot start, however ready the rig is
const titleKey = computed(() => {
  if (rows.value.length) return 'notReady';
  return props.hasSequence ? 'ready' : 'rigReady';
});

const darkText = computed(() => {
  const site = siteFromProfile(store.profileInfo);
  const dark = site && darkFrom(props.nowMs, NIGHT_SUN_ALT_DEG, site);
  if (!dark) return '';
  return dark > props.nowMs
    ? t('components.overview.darkFrom', { time: formatClock(dark) })
    : t('components.overview.dark');
});
</script>
