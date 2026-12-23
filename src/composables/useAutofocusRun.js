import { computed, onMounted, ref, watch } from 'vue';
import apiService from '@/services/apiService';
import { useAutofocusStore } from '@/store/autofocusStore';
import { useLogStore } from '@/store/logStore';
import { apiStore } from '@/store/store';
import { selectAfStatusEntries } from '@/utils/afStatusLog';
import { autofocusResult, describeAutofocusRun } from '@/utils/autofocusRun';

const RESTORED = /restoring the focuser position to (\d+)/;

/**
 * The autofocus run on display.
 * @param {import('vue').Ref<object|null>} hfRun  Hocus Focus' live run, as AfShowGraph reports it
 */
export function useAutofocusRun(hfRun) {
  const store = apiStore();
  const logStore = useLogStore();
  const autofocusStore = useAutofocusStore();

  const lastLogEntry = computed(() => selectAfStatusEntries(logStore.LogsInfo.logs, 1)[0] ?? null);
  const finishEntry = computed(() =>
    ['complete', 'failed'].includes(lastLogEntry.value?.kind) ? lastLogEntry.value : null
  );

  // When the view opens, log and events may still end with the previous run: its end says nothing
  // about this one. Unless it has just ended: N.I.N.A. leaves its window open for ten seconds, in
  // which a minimized one may be opened again.
  const sinceFinish = Date.now() - new Date(autofocusStore.lastFinishTime).getTime();
  const justFinished = autofocusStore.isFinished && sinceFinish >= 0 && sinceFinish < 12000;
  const oldFinish = justFinished ? null : (finishEntry.value?.timestamp ?? null);
  const oldRun = autofocusStore.isFinished && !justFinished ? autofocusStore.lastStartTime : null;
  const seenRunning = ref(false);
  watch(
    () => store.focuserAfInfo?.autofocus_running,
    (running) => {
      if (running) seenRunning.value = true;
    },
    { immediate: true }
  );
  const eventsAreCurrent = computed(
    () => oldRun === null || autofocusStore.lastStartTime !== oldRun
  );

  const finish = computed(() => {
    const info = store.focuserAfInfo;
    if (info?.autofocus_running) return null;
    if (seenRunning.value && info?.afError) return 'failed';
    if (finishEntry.value && finishEntry.value.timestamp !== oldFinish) {
      return finishEntry.value.kind;
    }
    if (eventsAreCurrent.value && autofocusStore.isFinished) return 'complete';
    return null;
  });

  const run = computed(() =>
    describeAutofocusRun({
      hfRun: hfRun.value,
      events: eventsAreCurrent.value ? autofocusStore.points : [],
      finish: finish.value,
      offsetSteps: store.profileInfo?.FocuserSettings?.AutoFocusInitialOffsetSteps,
    })
  );

  // From the events, newest first: Hocus Focus sorts the points of its run by position
  const lastHfr = computed(() =>
    eventsAreCurrent.value ? (autofocusStore.points[0]?.HFR ?? null) : null
  );

  // Without Hocus Focus the result stands in the report N.I.N.A. writes at the end
  const report = ref(null);
  async function loadReport() {
    if (run.value.phase !== 'done' || hfRun.value) return;
    const response = await apiService.focuserLastAf();
    report.value = response?.Success ? response.Response : null;
  }
  watch(() => run.value.phase, loadReport);
  onMounted(loadReport);

  const result = computed(() =>
    run.value.phase === 'done' ? autofocusResult(hfRun.value, report.value) : null
  );

  // N.I.N.A.'s last line after a failure: "... so restoring the focuser position to 25000". The
  // plugin hands out the same line as error text, unless it knows a real reason.
  const errorText = computed(() => store.focuserAfInfo?.afErrorText || '');
  const restoredTo = computed(() => {
    if (run.value.phase !== 'failed') return null;
    const match = RESTORED.exec(errorText.value) ?? RESTORED.exec(finishEntry.value?.message ?? '');
    return match ? Number(match[1]) : null;
  });
  const reason = computed(() => (RESTORED.test(errorText.value) ? '' : errorText.value));

  return { run, result, restoredTo, reason, lastHfr, lastLogEntry };
}
