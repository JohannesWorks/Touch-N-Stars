<template>
  <!-- z-20: above the picture (z-10), below every dialog and the "More" menu -->
  <div
    class="absolute top-3 left-(--nav-offset) bg-gradient-to-br from-gray-800/80 to-gray-900/90 backdrop-blur-lg px-3 py-2 text-white flex items-center gap-1.5 rounded-lg border border-gray-700/50 z-20 shadow-lg shadow-black/40 transition-all duration-300 portrait:hidden"
  >
    <StartStopButton @pressed="toogleState()" />
    <button
      v-if="liveStackStore.resetSupported && store.isPINS"
      class="flex items-center justify-center w-10 h-10 rounded-full bg-gray-600 text-white border border-gray-400"
      :title="t('plugins.livestack.reset')"
      @click="resetLivestack()"
    >
      <TrashIcon class="w-5 h-5 text-red-400" />
    </button>
    <TargetFilterSelector :isPortrait="false" />
    <LivestackSettings />
    <StackFrameCounter />
  </div>
  <div
    class="absolute top-24 left-2 right-28 bg-gradient-to-br from-gray-800/80 to-gray-900/90 backdrop-blur-lg px-3 py-3 text-gray-300 rounded-lg border border-gray-700/50 z-20 shadow-lg shadow-black/40 transition-all duration-300 landscape:hidden"
  >
    <div class="flex justify-between items-center gap-2 mb-3">
      <div class="flex gap-1.5">
        <StartStopButton @pressed="toogleState()" />
        <button
          v-if="liveStackStore.resetSupported"
          class="flex items-center justify-center w-10 h-10 rounded-full bg-gray-600 text-white border border-gray-400"
          :title="t('plugins.livestack.reset')"
          @click="resetLivestack()"
        >
          <TrashIcon class="w-5 h-5 text-red-400" />
        </button>
      </div>
      <div class="flex gap-1.5">
        <LivestackSettings />
        <StackFrameCounter />
      </div>
    </div>
    <TargetFilterSelector :isPortrait="true" />
  </div>
</template>

<script setup>
import StackFrameCounter from './FrameCounter.vue';
import LivestackSettings from './LivestackSettings.vue';
import TargetFilterSelector from './TargetFilterSelector.vue';
import StartStopButton from './StartStopButton.vue';
import { TrashIcon } from '@heroicons/vue/24/solid';
import { useLivestackStore } from '../store/livestackStore.js';
import apiService from '@/services/apiService';
import { useI18n } from 'vue-i18n';
import { apiStore } from '@/store/store';

const liveStackStore = useLivestackStore();
const store = apiStore();

const { t } = useI18n();
const emit = defineEmits(['error']);

const setError = (message) => emit('error', message);

const toogleState = () => {
  if (liveStackStore.status === 'running') {
    stopLivestack();
  } else {
    startLivestack();
  }
};

const startLivestack = async () => {
  const previousStatus = liveStackStore.status;
  liveStackStore.status = 'waiting';
  setError(null);

  try {
    const result = await apiService.livestackStart();
    if (result.Success) {
      console.log('Livestack started successfully');
    } else {
      setError(result.Error || t('plugins.livestack.errors.start_failed'));
      liveStackStore.status = previousStatus;
    }
  } catch (error) {
    console.error('Error starting livestack:', error);
    setError(
      t('plugins.livestack.errors.start_exception', {
        message: error.message,
      })
    );
    liveStackStore.status = previousStatus;
    return;
  }

  // Assume running after successful start until websocket updates
  liveStackStore.status = 'running';
};

const stopLivestack = async () => {
  const previousStatus = liveStackStore.status;
  liveStackStore.status = 'waiting';
  setError(null);

  try {
    const result = await apiService.livestackStop();
    if (result.Success) {
      console.log('Livestack stop successfully');
      liveStackStore.status = 'stopped';
    } else {
      setError(result.Error || t('plugins.livestack.errors.stop_failed'));
      liveStackStore.status = previousStatus;
    }
  } catch (error) {
    console.error('Error stoping livestack:', error);
    setError(t('plugins.livestack.errors.stop_exception', { message: error.message }));
    liveStackStore.status = previousStatus;
  }
};

const resetLivestack = async () => {
  setError(null);
  try {
    const result = await apiService.livestackReset();
    if (result.Success) {
      liveStackStore.resetStack();
    } else {
      setError(result.Error || t('plugins.livestack.errors.reset_failed'));
    }
  } catch (error) {
    if (error.response?.status === 404) {
      liveStackStore.resetSupported = false;
      return;
    }
    console.error('Error resetting livestack:', error);
    setError(t('plugins.livestack.errors.reset_exception', { message: error.message }));
  }
};
</script>
