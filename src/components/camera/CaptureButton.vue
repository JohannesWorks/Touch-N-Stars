<template>
  <div
    class="fixed z-50 bg-ground/70 backdrop-blur-md p-1.5 rounded-card border border-line shadow-lg shadow-black transition-all duration-300"
    :class="containerClasses"
    :style="containerStyle"
  >
    <!-- Kept inside the root: a comment before it turns the component into a fragment in dev,
         and CameraPage measures its $el. -->
    <!-- Close dropdown when clicking outside -->
    <div v-if="showDropdown" class="dropdown-backdrop" @click="showDropdown = false"></div>

    <!-- What the next picture is taken with; a tap opens the setting -->
    <div
      class="grid gap-1"
      :class="isLandscape ? 'order-last grid-cols-2' : 'auto-cols-fr grid-flow-col'"
    >
      <button
        v-for="tile in tiles"
        :key="tile.id"
        type="button"
        class="flex min-w-0 flex-col items-center justify-center gap-1 rounded-chip bg-surface-2 px-1 hover:bg-surface-3"
        :class="isLandscape ? 'min-h-9' : 'min-h-touch'"
        :data-testid="`capture-${tile.id}`"
        @click="openCameraSettings(tile.tab)"
      >
        <span class="tns-stat-label max-w-full tracking-normal!">{{ tile.label }}</span>
        <span class="max-w-full truncate text-sm font-semibold leading-none text-content">
          {{ tile.value }}
        </span>
      </button>
    </div>

    <div
      class="items-center"
      :class="isLandscape ? 'flex flex-col gap-1.5' : 'grid grid-cols-[1fr_auto_1fr] gap-3'"
    >
      <!-- One picture or one after the other -->
      <div
        class="grid w-full grid-cols-2 gap-0.5 rounded-control border border-line-strong bg-surface-2 p-0.5"
        :class="isLandscape ? 'order-2' : ''"
        role="group"
      >
        <button
          v-for="series in [false, true]"
          :key="String(series)"
          type="button"
          class="min-h-11 min-w-0 truncate rounded-chip px-0.5 text-xs font-semibold transition-colors min-[380px]:text-sm"
          :class="showsSeries === series ? 'bg-accent-action text-white' : 'text-content-muted'"
          :aria-pressed="showsSeries === series"
          :data-testid="series ? 'capture-series' : 'capture-single'"
          @click="setSeries(series)"
        >
          {{ $t(`components.camera.capture.${series ? 'series' : 'single'}`) }}
        </button>
      </div>

      <div class="flex items-center justify-center gap-2" :class="isLandscape ? 'order-1' : ''">
        <!-- Shutter: takes the picture, stops what runs -->
        <button
          type="button"
          class="relative shrink-0 rounded-full flex items-center justify-center shadow-md shadow-black border border-line-strong active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 transition-all duration-150 ease-out lg:w-16 lg:h-16"
          :class="[
            canStop ? 'bg-status-danger' : 'bg-surface-3',
            isLandscape ? 'w-14 h-14' : 'w-16 h-16',
          ]"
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
        <button
          v-if="isLandscape"
          type="button"
          class="min-h-touch min-w-touch rounded-full bg-surface-3 flex items-center justify-center border border-line-strong"
          :aria-label="$t('components.camera.settings')"
          :title="$t('components.camera.settings')"
          @click="openCameraSettings('camera')"
        >
          <Cog6ToothIcon class="w-6 h-6 text-content-muted" />
        </button>
      </div>

      <!-- Exposure Time Input with Dropdown -->
      <div
        class="flex min-w-0 w-full flex-col items-center gap-1"
        :class="isLandscape ? 'order-3' : ''"
      >
        <label for="exposure" class="max-w-full truncate text-xs leading-none text-content-muted">
          {{ $t('components.camera.exposure_time') }}
        </label>

        <div class="relative w-full">
          <input
            id="exposure"
            v-model.number="settingsStore.camera.exposureTime"
            type="number"
            min="0"
            step="0.1"
            class="tns-input w-full text-center pl-1! pr-9!"
            @focus="showDropdown = false"
          />

          <button
            type="button"
            class="absolute right-0 top-0 h-full w-8 flex items-center justify-center bg-surface-3 border-l border-line-strong rounded-r-control hover:bg-surface-2 transition-colors"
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
    </div>

    <Modal :show="settingsTab !== ''" @close="settingsTab = ''">
      <template #header>
        <h2 class="text-2xl font-semibold">{{ $t('components.camera.settings') }}</h2>
      </template>

      <template #body>
        <SettingsModal :initialTab="settingsTab" />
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
import { ChevronDownIcon, Cog6ToothIcon } from '@heroicons/vue/24/outline';
import Spinner from '@/components/helpers/Spinner.vue';
import { useI18n } from 'vue-i18n';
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
// Tab of the settings dialog, empty while it is closed
const settingsTab = ref('');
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
const gain = computed(() => {
  const values = [
    store.profileInfo?.SnapShotControlSettings?.Gain,
    store.profileInfo?.CameraSettings?.Gain,
    store.cameraInfo.Gain,
  ];
  // -1 leaves it to the next one in line
  return values.find((value) => typeof value === 'number' && value !== -1) ?? '–';
});

const tiles = computed(() => {
  const { BinX, BinY } = store.cameraInfo;
  const list = [
    { id: 'gain', tab: 'camera', label: t('components.camera.gain'), value: gain.value },
    {
      id: 'binning',
      tab: 'camera',
      label: t('components.camera.binning_mode'),
      value: `${BinX ?? 1}x${BinY ?? 1}`,
    },
  ];
  if (store.filterInfo.Connected) {
    list.push({
      id: 'filter',
      tab: 'filter',
      label: t('components.camera.tab_filter'),
      value: store.filterInfo.SelectedFilter?.Name ?? '–',
    });
  }
  list.push({
    id: 'save',
    tab: 'snapshot',
    label: t('components.camera.capture.save'),
    value: store.profileInfo?.SnapShotControlSettings?.Save ? t('general.yes') : t('general.no'),
  });
  return list;
});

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
  gain: store.profileInfo.SnapShotControlSettings.Gain,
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

const openCameraSettings = (tab) => {
  settingsTab.value = tab;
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
    ? 'top-1/2 -translate-y-1/2 flex w-36 flex-col gap-1.5'
    : 'right-1/2 translate-x-1/2 flex w-[min(24rem,calc(100vw-1rem))] flex-col gap-2'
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
