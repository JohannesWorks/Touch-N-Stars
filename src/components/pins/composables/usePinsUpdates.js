import { computed, ref, watch } from 'vue';
import apiPinsService from '@/services/apiPinsService';
import { apiStore } from '@/store/store';

// Module-level so the Software tab (repository switch) and the Upgrade tab (the
// "updates available" hint) share one result.
const updatesCheckResult = ref(null);
const isCheckingUpdates = ref(false);
// The reason of the last failed check; an empty package list must not read as "up to date".
const updatesCheckError = ref('');
/** What the last check found, also for the overview of the settings. */
export const availableUpdatePackages = computed(() =>
  (updatesCheckResult.value?.packages ?? []).filter((pkg) => pkg.updateAvailable)
);

/** Pending system package updates on the PINS host. */
export function usePinsUpdates({ t, runner, loadOnPins = false }) {
  const store = apiStore();
  const { appendLog, getIp } = runner;

  async function checkUpdates() {
    if (!getIp() || isCheckingUpdates.value) return;

    isCheckingUpdates.value = true;
    try {
      const result = await apiPinsService.getPinsUpdatesCheck();
      if (!Array.isArray(result?.packages)) throw new Error('no package list');
      updatesCheckResult.value = result;
      updatesCheckError.value = '';
    } catch (error) {
      console.error(error);
      updatesCheckResult.value = null;
      updatesCheckError.value = t('plugins.pins.logs.updateCheckFailed', {
        message: error.message,
      });
      appendLog(updatesCheckError.value);
    } finally {
      isCheckingUpdates.value = false;
    }
  }

  if (loadOnPins) {
    watch(
      () => store.isPINS,
      (isPins) => {
        if (isPins) checkUpdates();
      },
      { immediate: true }
    );
  }

  return {
    updatesCheckResult,
    isCheckingUpdates,
    updatesCheckError,
    availableUpdatePackages,
    checkUpdates,
  };
}
