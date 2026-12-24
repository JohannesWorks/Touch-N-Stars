import { computed, onMounted, ref, watch } from 'vue';
import apiService from '@/services/apiService';
import { useAutofocusStore } from '@/store/autofocusStore';
import { useLogStore } from '@/store/logStore';
import { apiStore } from '@/store/store';
import { lastAfFinishTime, wasAfCancelled } from '@/utils/afStatusLog';

/**
 * Whether the last run found no focus. The plugin's autofocus info knows how a run ended, but it
 * keeps the error of a run through a later good one of the sequence. AUTOFOCUS-FINISHED only comes
 * after a good run. A run the user cancelled counts as an error there: the focus before still holds.
 * After a reload only the log knows about that.
 */
export function useAutofocusFailed() {
  const store = apiStore();
  const autofocusStore = useAutofocusStore();
  const logStore = useLogStore();
  return computed(() => {
    if (store.focuserAfInfo?.afError !== true) return false;
    if (store.afCancelled || autofocusStore.isFinished) return false;
    const { logs } = logStore.LogsInfo;
    return !wasAfCancelled(logs, { kind: 'failed', timestamp: lastAfFinishTime(logs) });
  });
}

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
  const failed = useAutofocusFailed();

  return { timestamp, failed };
}
