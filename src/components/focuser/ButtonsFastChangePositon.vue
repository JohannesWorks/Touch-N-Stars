<template>
  <div class="flex gap-1 focuser-buttons">
    <button
      class="tns-btn-secondary"
      @click="moveBy('changeBigMinus', -bigStep)"
      :disabled="isMoving"
    >
      <Spinner v-if="loadingButton === 'changeBigMinus'" size="sm" class="text-accent" />
      <span v-else-if="showSteps" class="text-base font-semibold tabular-nums">
        {{ stepLabel(-bigStep) }}
      </span>
      <label v-else
        ><ChevronDoubleLeftIcon class="w-5 h-5 sm:w-7 sm:h-7 landscape:w-4 landscape:h-4"
      /></label>
    </button>
    <button
      class="tns-btn-secondary"
      @click="moveBy('changeSmallMinus', -smallStep)"
      :disabled="isMoving"
    >
      <Spinner v-if="loadingButton === 'changeSmallMinus'" size="sm" class="text-accent" />
      <span v-else-if="showSteps" class="text-base font-semibold tabular-nums">
        {{ stepLabel(-smallStep) }}
      </span>
      <label v-else
        ><ChevronLeftIcon class="w-5 h-5 sm:w-7 sm:h-7 landscape:w-4 landscape:h-4"
      /></label>
    </button>
    <button
      class="tns-btn-secondary"
      @click="moveBy('changeSmallPlus', smallStep)"
      :disabled="isMoving"
    >
      <Spinner v-if="loadingButton === 'changeSmallPlus'" size="sm" class="text-accent" />
      <span v-else-if="showSteps" class="text-base font-semibold tabular-nums">
        {{ stepLabel(smallStep) }}
      </span>
      <label v-else
        ><ChevronRightIcon class="w-5 h-5 sm:w-7 sm:h-7 landscape:w-4 landscape:h-4"
      /></label>
    </button>
    <button
      class="tns-btn-secondary"
      @click="moveBy('changeBigPlus', bigStep)"
      :disabled="isMoving"
    >
      <Spinner v-if="loadingButton === 'changeBigPlus'" size="sm" class="text-accent" />
      <span v-else-if="showSteps" class="text-base font-semibold tabular-nums">
        {{ stepLabel(bigStep) }}
      </span>
      <label v-else
        ><ChevronDoubleRightIcon class="w-5 h-5 sm:w-7 sm:h-7 landscape:w-4 landscape:h-4"
      /></label>
    </button>
  </div>
</template>
<script setup>
import { apiStore } from '@/store/store';
import apiService from '@/services/apiService';
import { reportBackendRefusal } from '@/utils/backendErrors';
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import Spinner from '@/components/helpers/Spinner.vue';
import {
  ChevronRightIcon,
  ChevronLeftIcon,
  ChevronDoubleLeftIcon,
  ChevronDoubleRightIcon,
} from '@heroicons/vue/24/outline';

defineProps({
  // Says on the buttons how far they move instead of showing arrows
  showSteps: { type: Boolean, default: false },
});

const store = apiStore();
// Follows the profile so a newly applied AF step size takes effect without reopening the view.
const afStepsize = computed(() => store.profileInfo.FocuserSettings.AutoFocusStepSize);
const bigStep = computed(() => afStepsize.value * 5);
const smallStep = computed(() => afStepsize.value / 2);
const stepLabel = (step) => `${step < 0 ? '−' : '+'}${Math.round(Math.abs(step))}`;
const isMoving = ref(false);
const loadingButton = ref(null);
let target = null;
let releaseTimer = null;
let refreshTimer = null;

function release() {
  clearTimeout(releaseTimer);
  loadingButton.value = null;
  isMoving.value = false;
}

async function moveBy(button, step) {
  loadingButton.value = button;
  isMoving.value = true;
  target = Math.max(0, Math.round(store.focuserInfo.Position + step));
  clearTimeout(releaseTimer);
  releaseTimer = setTimeout(release, 5000);
  const result = await apiService.moveFocuser(target);
  if (reportBackendRefusal(result, 'components.backendErrors.focuserMove')) {
    release();
    return;
  }
  // A small step is done long before the next poll
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => store.refreshDeviceInfo('focuser'), 400);
}

watch(
  () => [store.focuserInfo.IsMoving, store.focuserInfo.Position],
  ([moving, position], [wasMoving]) => {
    if (moving) isMoving.value = true;
    // The poll may miss a short move altogether, then only the position tells
    else if (wasMoving || position === target) release();
  }
);

onBeforeUnmount(() => {
  clearTimeout(releaseTimer);
  clearTimeout(refreshTimer);
});
</script>

<style scoped>
/* Landscape Anpassungen */
@media screen and (orientation: landscape) {
  .focuser-buttons {
    gap: 0.25rem;
  }

  .focuser-buttons button {
    min-width: 2rem;
    min-height: 2rem;
    padding: 0.25rem;
  }
}
</style>
