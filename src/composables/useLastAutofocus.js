import { computed, onMounted, ref, watch } from 'vue';
import apiService from '@/services/apiService';
import { apiStore } from '@/store/store';

/**
 * The last autofocus run, read from the backend, so one from the focus page or by the sequence
 * counts too.
 */
export function useLastAutofocus() {
  const store = apiStore();
  const timestamp = ref(null);

  async function refresh() {
    if (!store.focuserInfo.Connected) return;
    const response = await apiService.focuserLastAf();
    timestamp.value = response?.Success ? (response.Response?.Timestamp ?? null) : null;
  }
  watch(
    () => store.focuserAfInfo?.autofocus_running,
    (running, wasRunning) => {
      if (wasRunning && !running) refresh();
    }
  );
  watch(() => store.focuserInfo.Connected, refresh);
  onMounted(refresh);

  // The last-af report carries no outcome: a failed run is written too (seen with Hocus Focus).
  // The plugin's autofocus info knows how the last run ended. A run the user cancelled counts as
  // an error there, but it writes no report: the last report and its focus still hold.
  const failed = computed(() => store.focuserAfInfo?.afError === true && !store.afCancelled);

  return { timestamp, failed };
}
