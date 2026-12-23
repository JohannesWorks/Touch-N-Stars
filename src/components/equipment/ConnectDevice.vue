<template>
  <!-- The way out of "please connect ...": connects the device of the profile right here, says what
       to do when that fails, and leads to the equipment page. -->
  <div class="flex flex-col gap-2" :data-testid="`connect-device-${device}`">
    <DeviceProblemCard
      v-if="problem && !compact"
      class="text-left"
      :showDevice="showName"
      :apiAction="slot.apiAction"
      :deviceName="name"
      :configurable="store.isPINS"
      :busy="isConnecting"
      @retry="connect"
      @ports="showPorts = true"
      @driver="showFinder = true"
      @settings="router.push('/equipment')"
    />
    <p v-else-if="blockers.length && !compact" class="text-center text-sm text-content-muted">
      {{ blockers.map((key) => $t(key)).join(' ') }}
    </p>

    <div class="flex flex-wrap items-center gap-2">
      <span v-if="showName && !(problem && !compact)" class="min-w-20 text-sm text-content">
        {{ name }}
      </span>
      <button
        v-if="canConnect && !problem"
        type="button"
        class="w-auto! grow"
        :class="compact ? 'tns-btn-secondary' : 'tns-btn-primary'"
        :disabled="busy"
        data-testid="connect-device-button"
        @click="connect"
      >
        <Spinner v-if="busy" size="sm" />
        {{ busy ? $t('common.connecting') : $t('components.selectDevices.connect') }}
      </button>
      <router-link
        v-if="!compact || !canConnect || problem"
        to="/equipment"
        class="w-auto! grow"
        :class="compact || canConnect || problem ? 'tns-btn-secondary' : 'tns-btn-primary'"
        @click="leave"
      >
        {{ $t('components.connectEquipment.open') }}
      </router-link>
    </div>

    <DriverFinderDialog
      v-if="showFinder"
      show
      :apiAction="slot.apiAction"
      :deviceName="name"
      :connected="Boolean(info.Connected)"
      @close="showFinder = false"
    />
    <SerialPortOverviewDialog
      v-if="showPorts"
      show
      :focusAction="slot.apiAction"
      @close="showPorts = false"
    />
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, onBeforeUnmount, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';
import DeviceProblemCard from '@/components/equipment/DeviceProblemCard.vue';
import Spinner from '@/components/helpers/Spinner.vue';
import { useEquipmentConnection } from '@/composables/useEquipmentConnection';
import { useDeviceProblemStore } from '@/store/deviceProblemStore';
import { useGuiderStore } from '@/store/guiderStore';
import { apiStore } from '@/store/store';
import { slotForApiName, slotNameKey } from '@/utils/deviceSlots';
import { phd2ConnectBlockers } from '@/utils/equipmentDevices';

const DriverFinderDialog = defineAsyncComponent(() => import('./DriverFinderDialog.vue'));
const SerialPortOverviewDialog = defineAsyncComponent(
  () => import('./serialPorts/SerialPortOverviewDialog.vue')
);

const props = defineProps({
  // apiName of the slot, see deviceSlots.js
  device: { type: String, required: true },
  // Names the device, where several are missing
  showName: { type: Boolean, default: false },
  // One button beside or below a short hint. A problem is then dealt with on the equipment page.
  compact: { type: Boolean, default: false },
});

const { t } = useI18n();
const router = useRouter();
const store = apiStore();
const guiderStore = useGuiderStore();
const problemStore = useDeviceProblemStore();
const { isConnecting, retryDevice } = useEquipmentConnection();

const slot = computed(() => slotForApiName(props.device));
const name = computed(() => t(slotNameKey(slot.value.apiAction)));
const info = computed(() => store[slot.value.infoKey]);
const problem = computed(() => problemStore.problemOf(slot.value.apiAction));

const chosen = computed(() =>
  store.existingEquipmentList.find(({ apiName }) => apiName === props.device)
);
const blockers = computed(() =>
  phd2ConnectBlockers({
    selectedGuider: props.device === 'guider' && chosen.value?.id === 'PHD2_Single' ? 'PHD2' : '',
    isPINS: store.isPINS,
    mountConnected: store.mountInfo.Connected,
    guidecamOk: guiderStore.guidecamOk,
  })
);
// Without a device in the profile there is nothing to connect: it is chosen on the equipment page.
const canConnect = computed(
  () => store.profileStatus === 'ready' && Boolean(chosen.value) && blockers.value.length === 0
);

// The polled state follows a connect by some seconds. Until then the button must not offer it again.
const STATE_LAG_MS = 20000;
const settling = ref(false);
let settleTimer = null;
const busy = computed(
  () => isConnecting.value || settling.value || problemStore.isAttemptRunning(slot.value.apiAction)
);

async function connect() {
  if (!(await retryDevice(props.device))) return;
  settling.value = true;
  clearTimeout(settleTimer);
  settleTimer = setTimeout(() => (settling.value = false), STATE_LAG_MS);
}
onBeforeUnmount(() => clearTimeout(settleTimer));

const showFinder = ref(false);
const showPorts = ref(false);

// The atlas lies over the pages and would stay on top of the equipment page.
function leave() {
  store.showSkyAtlas = false;
}
</script>
