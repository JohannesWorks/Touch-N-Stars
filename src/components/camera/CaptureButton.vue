<template>
  <div
    class="fixed z-50 bg-ground/70 backdrop-blur-md p-2 rounded-card border border-line shadow-lg shadow-black transition-all duration-300"
    :class="containerClasses"
    :style="containerStyle"
  >
    <!-- Kept inside the root: a comment before it turns the component into a fragment in dev,
         and CameraPage measures its $el. -->
    <!-- Close dropdown when clicking outside -->
    <div v-if="showDropdown" class="dropdown-backdrop" @click="showDropdown = false"></div>

    <!-- What the next picture is taken with -->
    <div class="flex gap-1.5" :class="isLandscape ? 'w-24 flex-col' : 'w-full'">
      <select
        class="tns-select min-w-0 flex-1 px-1.5! text-xs min-[380px]:text-sm"
        :value="gain"
        :aria-label="$t('components.camera.gain')"
        :disabled="sequenceStore.sequenceRunning"
        data-testid="capture-gain"
        @change="changeGain($event.target)"
      >
        <option v-for="value in gainChoices" :key="value" :value="value">
          {{ $t('components.camera.gain') }} {{ value }}
        </option>
        <option v-if="!gainList.length" value="other">
          {{ $t('components.camera.capture.otherGain') }}
        </option>
      </select>
      <select
        v-if="binningModes.length > 1"
        class="tns-select min-w-0 flex-1 px-1.5! text-xs min-[380px]:text-sm"
        :value="binningValue"
        :aria-label="$t('components.camera.binning_mode')"
        :disabled="deviceBusy || savingBinning"
        data-testid="capture-binning"
        @change="saveBinning($event.target)"
      >
        <!-- INDI can leave the camera at a binning that is not in its list, such as 1x2 -->
        <option
          v-if="!binningModes.some(({ Name }) => Name === binningValue)"
          :value="binningValue"
        >
          Bin {{ binningValue }}
        </option>
        <option v-for="mode in binningModes" :key="mode.Name" :value="mode.Name">
          Bin {{ mode.Name }}
        </option>
      </select>
      <select
        v-if="store.filterInfo.Connected && store.filterInfo.AvailableFilters?.length"
        class="tns-select min-w-0 flex-1 px-1.5! text-xs min-[380px]:text-sm"
        :value="store.filterNr"
        :aria-label="$t('components.camera.tab_filter')"
        :disabled="deviceBusy"
        data-testid="capture-filter"
        @change="changeFilter($event.target)"
      >
        <option
          v-for="filter in store.filterInfo.AvailableFilters"
          :key="filter.Id"
          :value="filter.Id"
        >
          {{ filter.Name }}
        </option>
      </select>
    </div>

    <div
      class="flex items-center"
      :class="isLandscape ? 'flex-col gap-2' : 'w-full justify-between px-1'"
    >
      <!-- Shutter: takes the picture, stops what runs -->
      <button
        type="button"
        class="relative shrink-0 rounded-full flex items-center justify-center shadow-md shadow-black border border-line-strong active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 transition-all duration-150 ease-out w-12 h-12 lg:w-16 lg:h-16"
        :class="[canStop ? 'bg-status-danger' : 'bg-surface-3']"
        :aria-label="shutterLabel"
        :title="shutterLabel"
        data-testid="capture-shutter"
        :data-haptic="canStop ? 'medium' : 'light'"
        :disabled="shutterDisabled"
        @click="handleCaptureClick"
      >
        <template v-if="canStop">
          <svg
            v-if="store.cameraInfo.IsExposing"
            class="absolute inset-0 w-full h-full"
            viewBox="0 0 36 36"
          >
            <path
              class="text-white/30 fill-none stroke-current stroke-[2.8]"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
            <path
              class="fill-none stroke-white stroke-[2.8]"
              :style="{ strokeDasharray: cameraStore.exposureProgress + ', 100' }"
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            />
          </svg>
          <span class="z-10 flex flex-col items-center gap-1 text-white">
            <span class="h-3.5 w-3.5 rounded-xs bg-white"></span>
            <span
              v-if="store.cameraInfo.IsExposing"
              class="text-xs font-semibold leading-none tabular-nums"
            >
              {{ cameraStore.exposureCountdown }}s
            </span>
          </span>
        </template>
        <Spinner v-else-if="cameraStore.isLoadingImage" size="md" class="text-content" />
        <svg v-else class="w-full h-full" viewBox="0 0 72 72">
          <circle cx="36" cy="36" r="25" fill="none" stroke="#D1D5DB" stroke-width="2" />
          <circle cx="36" cy="36" r="13" fill="#DC2626" stroke="none" />
        </svg>
      </button>

      <!-- One picture after the other until stopped -->
      <button
        type="button"
        class="w-12 h-12 lg:w-16 lg:h-16 shrink-0 rounded-full bg-surface-3 flex items-center justify-center shadow-md shadow-black border transition-colors duration-200"
        :class="
          showsSeries ? 'text-status-ok border-status-ok' : 'text-content-muted border-line-strong'
        "
        :aria-label="$t('components.camera.capture.series')"
        :title="$t('components.camera.capture.series')"
        :aria-pressed="showsSeries"
        data-testid="capture-series"
        @click="setSeries(!showsSeries)"
      >
        <ArrowPathIcon class="w-7 h-7" />
      </button>

      <!-- Exposure Time Input with Dropdown -->
      <div
        class="flex shrink-0 flex-col items-center gap-1"
        :class="isLandscape ? 'min-w-20' : 'w-24'"
      >
        <label for="exposure" class="whitespace-nowrap text-xs leading-none text-content-muted">
          {{ $t('components.camera.exposure_time') }}
        </label>

        <div class="relative" :class="isLandscape ? 'w-20' : 'w-full'">
          <input
            id="exposure"
            v-model.number="settingsStore.camera.exposureTime"
            type="number"
            min="0"
            step="0.1"
            class="tns-input w-full text-center pl-1! pr-8!"
            @focus="showDropdown = false"
          />

          <button
            type="button"
            class="absolute right-0 top-0 h-full w-7 flex items-center justify-center bg-surface-3 border-l border-line-strong rounded-r-control hover:bg-surface-2 transition-colors"
            :aria-label="$t('components.camera.exposure_time')"
            :aria-expanded="showDropdown"
            @click="showDropdown = !showDropdown"
          >
            <ChevronDownIcon class="w-4 h-4 text-content-muted" />
          </button>

          <!-- Dropdown Menu -->
          <div
            v-if="showDropdown"
            :class="[
              'absolute z-50 bg-surface-2 border border-line-strong rounded-control shadow-lg max-h-48 overflow-y-auto scrollbar-hide',
              dropdownClasses,
            ]"
          >
            <div class="py-1">
              <!-- Quick Times -->
              <button
                v-for="time in quickTimes"
                :key="'quick-' + time"
                @click="selectTime(time)"
                class="w-full text-left px-3 min-h-touch text-sm text-content hover:bg-surface-3 transition-colors"
              >
                {{ formatTime(time) }}
              </button>

              <!-- Common Times -->
              <button
                v-for="time in commonTimes"
                :key="'common-' + time"
                @click="selectTime(time)"
                class="w-full text-left px-3 min-h-touch text-sm text-content hover:bg-surface-3 transition-colors"
              >
                {{ formatTime(time) }}
              </button>

              <!-- Long Exposure -->
              <button
                v-for="time in longTimes"
                :key="'long-' + time"
                @click="selectTime(time)"
                class="w-full text-left px-3 min-h-touch text-sm text-content hover:bg-surface-3 transition-colors"
              >
                {{ formatTime(time) }}
              </button>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        class="w-12 h-12 lg:w-16 lg:h-16 shrink-0 rounded-full bg-surface-3 flex items-center justify-center shadow-md shadow-black border border-line-strong"
        :aria-label="$t('components.camera.settings')"
        :title="$t('components.camera.settings')"
        data-testid="capture-settings"
        @click="openSettings = true"
      >
        <Cog6ToothIcon class="w-7 h-7 text-content-muted" />
      </button>
    </div>

    <Modal :show="openSettings" @close="openSettings = false">
      <template #header>
        <h2 class="text-2xl font-semibold">{{ $t('components.camera.settings') }}</h2>
      </template>

      <template #body>
        <SettingsModal />
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import apiService from '@/services/apiService';
import { useCameraStore } from '@/store/cameraStore';
import { useSettingsStore } from '@/store/settingsStore';
import { useSequenceStore } from '@/store/sequenceStore';
import { apiStore } from '@/store/store';
import Modal from '@/components/helpers/Modal.vue';
import SettingsModal from '@/components/camera/SettingsModal.vue';
import { ArrowPathIcon, ChevronDownIcon, Cog6ToothIcon } from '@heroicons/vue/24/outline';
import Spinner from '@/components/helpers/Spinner.vue';
import { useI18n } from 'vue-i18n';
import { useCameraDefaults } from '@/composables/useCameraDefaults';
import { useProfileSetting } from '@/composables/useProfileSetting';
import { reportBackendRefusal } from '@/utils/backendErrors';
import { gainOptions } from '@/utils/gainOptions';
import { useOrientation } from '@/composables/useOrientation';

const props = defineProps({
  // Height in px of a panel docked at the bottom of the stage; in portrait the
  // button moves clear of it.
  dockOffset: {
    type: Number,
    default: 0,
  },
});

const cameraStore = useCameraStore();
const settingsStore = useSettingsStore();
const sequenceStore = useSequenceStore();
const store = apiStore();
const { t } = useI18n();
const openSettings = ref(false);
const showDropdown = ref(false);

let saveDebounce;
watch(
  () => settingsStore.camera.exposureTime,
  () => {
    clearTimeout(saveDebounce);
    saveDebounce = setTimeout(() => settingsStore.saveCameraSettings(), 600);
  }
);

// Astrophotography exposure time presets
const quickTimes = [0.1, 0.2, 0.5, 1, 2, 3, 5];
const commonTimes = [10, 15, 20, 30, 45, 60, 90, 120];
const longTimes = [180, 240, 300, 480, 600, 900];

// --- What the next picture is taken with ---
const {
  gain: defaultGain,
  gainValue: defaultGainValue,
  binningModes,
  binningValue,
  saveBinning,
  saving: savingBinning,
} = useCameraDefaults();
// -1 takes the camera's default
const snapshotGain = useProfileSetting('SnapShotControlSettings-Gain', { fallback: -1 });
const gain = computed(() =>
  snapshotGain.value.value === -1 ? defaultGainValue.value : snapshotGain.value.value
);
const gainList = computed(() => store.cameraInfo.Gains ?? []);
const gainChoices = computed(() =>
  gainOptions({
    list: gainList.value,
    min: store.cameraInfo.GainMin,
    max: store.cameraInfo.GainMax,
    current: gain.value,
  })
);

// Like the settings dialog: the test pictures and the camera's default share one gain
async function changeGain(select) {
  if (select.value === 'other') {
    select.value = String(gain.value);
    openSettings.value = true;
    return;
  }
  const next = Number(select.value);
  await Promise.all([snapshotGain.save(next), defaultGain.save(next)]);
  // The select keeps the picked option even when the value did not take
  select.value = String(gain.value);
}

// Neither the wheel nor the binning may change under a picture
const deviceBusy = computed(
  () =>
    sequenceStore.sequenceRunning ||
    store.cameraInfo.IsExposing ||
    cameraStore.loading ||
    cameraStore.isLooping
);

async function changeFilter(select) {
  store.filterNr = Number(select.value);
  const response = await apiService.changeFilter(store.filterNr);
  if (reportBackendRefusal(response, 'components.backendErrors.filterChange')) {
    store.filterNr = store.filterInfo.SelectedFilter?.Id ?? null;
    select.value = String(store.filterNr);
  }
}

// A sequence or another page may move the wheel too
watch(
  () => store.filterInfo.SelectedFilter?.Id,
  (id) => (store.filterNr = id ?? null),
  { immediate: true }
);

// --- Shutter ---
const showsSeries = computed(() => cameraStore.isLooping || cameraStore.seriesMode);
const canStop = computed(() => store.cameraInfo.IsExposing || cameraStore.isLooping);
const shutterDisabled = computed(
  () =>
    sequenceStore.sequenceRunning ||
    (!canStop.value && (cameraStore.loading || !(settingsStore.camera.exposureTime > 0)))
);
const shutterLabel = computed(() => {
  if (canStop.value) return t('components.camera.capture.stop');
  return t(`components.camera.capture.${cameraStore.seriesMode ? 'startSeries' : 'start'}`);
});

const readCaptureSettings = () => ({
  exposureTime: settingsStore.camera.exposureTime,
  gain: snapshotGain.value.value,
  solve: settingsStore.camera.useSolve,
});

const handleCaptureClick = () => {
  if (canStop.value) {
    // Cleared first, so no further picture starts while the abort is on its way
    cameraStore.isLooping = false;
    if (store.cameraInfo.IsExposing) cameraStore.abortExposure(apiService);
    return;
  }
  cameraStore.isLooping = cameraStore.seriesMode;
  const { exposureTime, gain: captureGain, solve } = readCaptureSettings();
  cameraStore.capturePhoto(apiService, exposureTime, captureGain, solve, readCaptureSettings);
};

// Takes effect on a running capture too: it goes on as a series, or ends with this picture.
const setSeries = (series) => {
  cameraStore.seriesMode = series;
  cameraStore.isLooping = series && (cameraStore.isLooping || cameraStore.loading);
};

const selectTime = (time) => {
  settingsStore.camera.exposureTime = time;
  showDropdown.value = false;
};

const formatTime = (seconds) => {
  if (seconds < 1) {
    return `${seconds}s`;
  } else if (seconds < 60) {
    return `${seconds}s`;
  } else {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    if (remainingSeconds === 0) {
      return `${minutes}m`;
    } else {
      return `${minutes}m ${remainingSeconds}s`;
    }
  }
};

// Check if in landscape mode
const { isLandscape } = useOrientation();

const containerClasses = computed(() =>
  isLandscape.value
    ? 'top-1/2 -translate-y-1/2 flex flex-row items-center gap-2'
    : 'right-1/2 translate-x-1/2 flex w-[min(23rem,calc(100vw-1rem))] flex-col items-center gap-2'
);

// Container dynamic styles.
// Anchored to --above-statusbar (bar height + safe area); --status-panel-height
// adds the height of whichever status bar panel (progress, camera/mount/filter
// info, guider graph) is currently open, so the action bar never gets covered.
// A panel docked at the stage bottom pushes the bar up past it in portrait. In
// landscape the bar stays put; the docked panel ends left of it instead.
const containerStyle = computed(() => {
  // Clear a camera cutout on the right in landscape (0 on devices without one).
  if (isLandscape.value) {
    return {
      right: 'calc(0.5rem + env(safe-area-inset-right, 0px))',
      // Centred above the status bar, or in what the on-screen keyboard leaves free, so the
      // exposure time stays visible
      top: 'calc((100% - max(var(--above-statusbar), var(--keyboard-inset))) / 2)',
    };
  }
  const offset = props.dockOffset;
  const dock = offset > 0 ? ` + var(--stage-inset) + ${offset}px + 0.5rem` : '';
  return { bottom: `calc(var(--above-statusbar) + var(--status-panel-height)${dock})` };
});

// Dropdown positioning classes
const dropdownClasses = computed(() => {
  if (isLandscape.value) {
    return 'bottom-full mb-2 right-0 w-40'; // Above input in landscape, aligned left (changed from right-0 to left-0)
  }
  return 'bottom-full mb-2 right-0 w-44'; // Above input in portrait (changed from top-full)
});
</script>

<style scoped>
/* Scrollbar for dropdown */
.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

/* Close dropdown when clicking outside */
.dropdown-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 40;
}
</style>
