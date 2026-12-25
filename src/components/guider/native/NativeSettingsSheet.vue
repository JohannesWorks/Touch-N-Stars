<template>
  <div ref="root" class="flex flex-col gap-3">
    <!-- Header: search, reload, Basic/Advanced (full sheet only) -->
    <div v-if="!namesMode && (twoPanes || !current)" class="relative">
      <MagnifyingGlassIcon
        class="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-content-faint"
      />
      <input
        v-model="query"
        type="search"
        class="tns-input pl-10!"
        :placeholder="t('components.guider.native.settings.search')"
        :aria-label="t('components.guider.native.settings.search')"
        data-testid="native-guider-settings-search"
      />
    </div>
    <div v-if="!namesMode" class="flex items-center gap-2">
      <div
        class="flex flex-1 rounded-control border border-line-strong bg-surface-2 p-1"
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          class="flex min-h-touch flex-1 items-center justify-center rounded-chip px-3 text-sm font-semibold transition-colors"
          :class="!advanced ? 'bg-accent-action text-white' : 'text-content-muted'"
          :aria-selected="!advanced"
          @click="setAdvanced(false)"
        >
          {{ t('components.guider.native.settings.basic') }}
        </button>
        <button
          type="button"
          role="tab"
          class="flex min-h-touch flex-1 items-center justify-center rounded-chip px-3 text-sm font-semibold transition-colors"
          :class="advanced ? 'bg-accent-action text-white' : 'text-content-muted'"
          :aria-selected="advanced"
          @click="setAdvanced(true)"
        >
          {{ t('components.guider.native.settings.advanced') }}
        </button>
      </div>
      <button
        type="button"
        class="tns-btn-secondary w-auto! shrink-0 px-3!"
        :disabled="store.settingsLoading"
        :title="t('components.guider.native.settings.refresh')"
        :aria-label="t('components.guider.native.settings.refresh')"
        @click="store.loadSettings()"
      >
        <ArrowPathIcon class="h-5 w-5" :class="{ 'animate-spin': store.settingsLoading }" />
      </button>
    </div>

    <!-- Load error (e.g. native guider not installed or another guider connected) -->
    <div
      v-if="store.settingsError"
      class="flex items-start gap-2 rounded-control border border-status-danger/40 bg-status-danger/10 p-3 text-sm text-status-danger"
    >
      <ExclamationTriangleIcon class="mt-0.5 h-5 w-5 shrink-0" />
      <div class="flex min-w-0 flex-col gap-1">
        <span class="font-semibold">{{ t('components.guider.native.settings.loadFailed') }}</span>
        <span class="break-words">{{ store.settingsError }}</span>
      </div>
    </div>

    <!-- Not connected: settings still editable, camera changes apply on connect -->
    <div
      v-else-if="visibleCount && !store.settingsConnected"
      class="rounded-control border border-line bg-surface-2 p-3 text-xs text-content-muted"
    >
      {{ t('components.guider.native.settings.notConnectedHint') }}
    </div>

    <!-- A setting that only applies after a reconnect was changed while connected -->
    <div
      v-if="store.reconnectNeeded"
      class="flex flex-wrap items-center justify-between gap-2 rounded-control border border-status-warn/40 bg-status-warn/10 p-3"
    >
      <span class="text-xs text-status-warn">
        {{ t('components.guider.native.settings.reconnectNeeded') }}
      </span>
      <button
        type="button"
        class="tns-btn-secondary w-auto! px-3! text-xs!"
        :disabled="store.reconnecting"
        @click="reconnect"
      >
        {{
          store.reconnecting
            ? t('components.guider.native.settings.reconnecting')
            : t('components.guider.native.settings.reconnectNow')
        }}
      </button>
    </div>
    <p v-if="store.reconnectError" class="text-xs text-status-danger break-words">
      {{
        t('components.guider.native.settings.reconnectFailed', { message: store.reconnectError })
      }}
    </p>

    <!-- Loading -->
    <div
      v-if="store.settingsLoading && !store.settings.length"
      class="flex items-center justify-center gap-2 p-6 text-sm text-content-muted"
    >
      <ArrowPathIcon class="h-5 w-5 animate-spin" />
      {{ t('components.guider.native.settings.loading') }}
    </div>

    <!-- Flat list of the requested settings (wizard / connect dialog) -->
    <div v-if="namesMode" class="flex flex-col divide-y divide-line">
      <NativeSettingField
        v-for="setting in namedSettings"
        :key="setting.name"
        :setting="setting"
        :compact="compact"
      />
      <div
        v-if="!store.settingsLoading && !store.settingsError && !namedSettings.length"
        class="py-3 text-sm text-content-muted"
      >
        {{ t('components.guider.native.settings.empty') }}
      </div>
    </div>

    <!-- Search results over all groups, advanced settings included -->
    <div v-else-if="query.trim()" class="flex flex-col gap-3">
      <button
        v-for="entry in foundGroups"
        :key="entry.group"
        type="button"
        class="tns-btn-secondary justify-between!"
        @click="openGroup(entry.group)"
      >
        {{ entry.title }}
        <ChevronRightIcon class="h-5 w-5 shrink-0" />
      </button>
      <div
        v-if="found.length"
        class="flex flex-col divide-y divide-line rounded-card border border-line bg-surface-1 px-4"
      >
        <template v-for="group in found" :key="group.group">
          <NativeSettingField
            v-for="setting in group.settings"
            :key="setting.name"
            :setting="setting"
            :caption="groupLabel(group.group)"
            :open="openSetting === setting.name"
            row
            @toggle="toggleSetting(setting.name)"
          />
        </template>
      </div>
      <p v-else-if="!foundGroups.length" class="p-4 text-center text-sm text-content-muted">
        {{ t('components.guider.native.settings.searchEmpty') }}
      </p>
    </div>

    <!-- Overview of the groups; the open one takes its place, or stands next to it -->
    <div v-else :class="twoPanes ? 'grid grid-cols-[20rem_minmax(0,1fr)] items-start gap-4' : ''">
      <nav
        v-if="twoPanes || !current"
        class="flex flex-col divide-y divide-line overflow-hidden rounded-card border border-line bg-surface-1"
        data-testid="native-guider-settings-overview"
      >
        <button
          v-for="entry in overview"
          :key="entry.group"
          type="button"
          class="flex min-h-touch w-full items-center gap-2 px-4 py-2 text-left"
          :class="twoPanes && entry.group === current?.group ? 'bg-accent/10' : ''"
          :aria-current="twoPanes && entry.group === current?.group ? 'true' : undefined"
          :data-testid="`native-guider-group-${entry.group}`"
          @click="openGroup(entry.group)"
        >
          <span class="flex min-w-0 flex-1 flex-col">
            <span class="text-sm font-semibold text-content">{{ entry.title }}</span>
            <span v-if="entry.summary" class="text-xs text-content-muted break-words">
              {{ entry.summary }}
            </span>
          </span>
          <span v-if="entry.changed" class="shrink-0 text-xs text-accent">
            {{ t('components.guider.native.settings.changedCount', { count: entry.changed }) }}
          </span>
          <ChevronRightIcon class="h-5 w-5 shrink-0 text-content-faint" />
        </button>
        <p
          v-if="!store.settingsLoading && !overview.length"
          class="p-4 text-center text-sm text-content-muted"
        >
          {{ t('components.guider.native.settings.empty') }}
        </p>
      </nav>

      <section v-if="current" class="flex min-w-0 flex-col gap-3">
        <button
          v-if="!twoPanes"
          type="button"
          class="flex min-h-touch items-center gap-2 text-left"
          :aria-label="`${t('components.guider.native.settings.overview')}, ${current.title}`"
          data-testid="native-guider-settings-back"
          @click="closeGroup"
        >
          <ChevronLeftIcon class="h-5 w-5 shrink-0 text-accent" />
          <span class="text-base font-semibold text-content">{{ current.title }}</span>
        </button>
        <h3 v-else class="text-base font-semibold text-content">{{ current.title }}</h3>

        <NativeDarkLibrary v-if="current.group === DARKS" />
        <div
          v-for="section in current.sections"
          :key="section.axis ?? 'all'"
          class="flex flex-col gap-1"
        >
          <h4 v-if="section.axis" class="tns-section-title">
            {{ t(`components.guider.native.settings.axes.${section.axis}`) }}
          </h4>
          <div
            class="flex flex-col divide-y divide-line rounded-card border border-line bg-surface-1 px-4"
          >
            <NativeSettingField
              v-for="setting in section.settings"
              :key="setting.name"
              :setting="setting"
              :open="openSetting === setting.name"
              :axisLabel="section.axis === 'ra' || section.axis === 'dec'"
              row
              @toggle="toggleSetting(setting.name)"
            />
          </div>
        </div>
        <!-- Settle criteria: settings of the N.I.N.A. profile, not the guider's own, so they are
             shown in Basic too -->
        <div v-if="current.group === 'Dither'" class="flex flex-col gap-1">
          <h4 class="tns-section-title">{{ t('components.guider.native.settings.settle') }}</h4>
          <div class="flex flex-col gap-3 rounded-card border border-line bg-surface-1 p-4">
            <p class="text-xs text-content-muted">
              {{ t('components.guider.native.settings.settleHint') }}
            </p>
            <SettingsSettle embedded />
          </div>
        </div>
        <!-- The device options of the guide camera. Gain, offset and binning are left out: the
             guider has them as settings of its own above. -->
        <GuideCameraSettings
          v-if="current.group === 'Camera' && hasGuideCameraSlot"
          :showExposure="false"
          class="rounded-card border border-line bg-surface-1 p-4 empty:hidden"
        />
      </section>
    </div>
  </div>
</template>

<script>
// Outside of setup, so it outlives the page: turning a tablet builds the page anew, and the open
// group stays open.
let lastGroup = null;
</script>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  ArrowPathIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ExclamationTriangleIcon,
  MagnifyingGlassIcon,
} from '@heroicons/vue/24/outline';
import { useBackButton } from '@/composables/useBackButton';
import { useNativeGuiderStore } from '@/store/nativeGuiderStore';
import { useToastStore } from '@/store/toastStore';
import {
  textOr,
  groupSettings,
  sentinelEffectiveValue,
  settingApplies,
  settingLabel,
  withGroup,
} from '@/utils/nativeGuider';
import {
  matchesQuery,
  searchSettings,
  settingChanged,
  settingSections,
  settingValueText,
  summarySettings,
} from '@/utils/nativeGuiderSettings';
import { readStored, writeStored } from '@/utils/safeStorage';
import NativeSettingField from '@/components/guider/native/NativeSettingField.vue';
import NativeDarkLibrary from '@/components/guider/native/NativeDarkLibrary.vue';
import GuideCameraSettings from '@/components/guider/GuideCameraSettings.vue';
import SettingsSettle from '@/components/guider/settingsSettle.vue';
import { apiStore } from '@/store/store';

const props = defineProps({
  /** Render only these settings, in this order, as a flat list (wizard / connect dialog). */
  names: { type: Array, default: null },
  compact: { type: Boolean, default: false },
  /** Room for the overview and the open group side by side. */
  twoPanes: { type: Boolean, default: false },
});

const { t, te } = useI18n();
const store = useNativeGuiderStore();

// Reconnecting disconnects the guider first: guiding stops, so ask like Stop does.
async function reconnect() {
  const ok = await useToastStore().showConfirmation(
    t('components.guider.native.settings.confirmReconnectTitle'),
    t('components.guider.native.settings.confirmReconnect'),
    t('common.confirm'),
    t('common.cancel')
  );
  if (ok) store.reconnectGuider();
}

const ADVANCED_KEY = 'nativeGuider.settings.advanced';
// PINS' guide camera slot (official NINA's profile has no GuideCameraSettings).
const mainStore = apiStore();
const hasGuideCameraSlot = computed(() => Boolean(mainStore.profileInfo?.GuideCameraSettings));

const advanced = ref(readStored(ADVANCED_KEY, 'false') === 'true');
const query = ref('');
const root = ref(null);
// Name of the open group, and of the one setting whose control is open
const openedGroup = ref(lastGroup);
watch(openedGroup, (group) => (lastGroup = group));
const openSetting = ref(null);

const namesMode = computed(() => Array.isArray(props.names) && props.names.length > 0);

const namedSettings = computed(() => {
  if (!namesMode.value) return [];
  return props.names
    .map((name) => store.settings.find((s) => s.name === name))
    .filter((s) => s && settingApplies(s, store.settings));
});

// No Dither group while the settings failed to load: the error box explains the empty sheet.
const groups = computed(() => {
  const list = groupSettings(store.settings, { advanced: advanced.value });
  return store.settingsError ? list : withGroup(list, 'Dither');
});

const visibleCount = computed(() =>
  namesMode.value
    ? namedSettings.value.length
    : groups.value.reduce((n, g) => n + g.settings.length, 0)
);

function setAdvanced(value) {
  advanced.value = value;
  writeStored(ADVANCED_KEY, value);
}

function groupLabel(group) {
  const key = `components.guider.native.settings.groups.${group}`;
  return textOr({ t, te }, key, group);
}

// Entry of the overview that is no group of the backend
const DARKS = 'DarkLibrary';

// "RA Predictive · Dec Predictive", "Exposure 2 s · Gain Default (120)"
function summaryOf(group) {
  return summarySettings(group)
    .map((setting) => {
      const effective = sentinelEffectiveValue(
        setting.name,
        mainStore.profileInfo?.GuideCameraSettings,
        mainStore.guideCameraInfo
      );
      const axis = { RaAlgorithm: 'ra', DecAlgorithm: 'dec' }[setting.name];
      const name = axis
        ? t(`components.guider.native.settings.axes.${axis}`)
        : settingLabel({ t, te }, setting);
      return `${name} ${settingValueText({ t, te }, setting, effective)}`;
    })
    .join(' · ');
}

const overview = computed(() => {
  if (store.settingsError && !groups.value.length) return [];
  const list = groups.value.map((group) => ({
    group: group.group,
    title: groupLabel(group.group),
    summary: summaryOf(group),
    changed: group.settings.filter(settingChanged).length,
    sections: group.settings.length ? settingSections(group.settings) : [],
  }));
  if (!store.settingsError && store.settings.length) {
    const title = t('components.guider.native.darks.title');
    const summary = store.darksRunning
      ? t('components.guider.native.darks.statusCapturing')
      : store.status?.darkLibrary || '';
    list.push({ group: DARKS, title, summary, changed: 0, sections: [] });
  }
  return list;
});

// Side by side there is always one open
const current = computed(
  () =>
    overview.value.find(({ group }) => group === openedGroup.value) ??
    (props.twoPanes ? overview.value[0] : undefined)
);

const found = computed(() => searchSettings({ t, te }, store.settings, query.value));
// Settling, the dark library and the camera options are no settings of the guider: their group is
const foundGroups = computed(() =>
  overview.value.filter(({ group, title }) => {
    const settle = group === 'Dither' ? t('components.guider.native.settings.settle') : '';
    return matchesQuery(query.value, [title, settle]);
  })
);

function toggleSetting(name) {
  openSetting.value = openSetting.value === name ? null : name;
}
watch(query, () => (openSetting.value = null));

function scroller() {
  let node = root.value?.parentElement;
  while (node && node !== document.body) {
    const { overflowY } = getComputedStyle(node);
    if (['auto', 'scroll'].includes(overflowY) && node.scrollHeight > node.clientHeight) {
      return node;
    }
    node = node.parentElement;
  }
  return document.scrollingElement;
}

// The group starts at its top, and the overview comes back where it was left
let overviewScroll = 0;
async function openGroup(group) {
  if (!props.twoPanes) {
    overviewScroll = query.value.trim() ? 0 : scroller().scrollTop;
  }
  query.value = '';
  openSetting.value = null;
  openedGroup.value = group;
  await nextTick();
  if (!props.twoPanes) scroller().scrollTop = 0;
}
async function closeGroup() {
  openSetting.value = null;
  openedGroup.value = null;
  await nextTick();
  scroller().scrollTop = overviewScroll;
}
useBackButton(
  () => !props.twoPanes && Boolean(openedGroup.value) && !query.value.trim(),
  closeGroup
);

onMounted(() => {
  store.loadSettings();
});

// settingsConnected comes with the settings, so a connect or disconnect after they loaded left
// "Guider connected" and "the native guider is not connected" on screen together (wizard).
watch(
  () => mainStore.guiderInfo?.Connected,
  (connected, wasConnected) => {
    if (wasConnected !== undefined && connected !== wasConnected) store.loadSettings();
  }
);
</script>
