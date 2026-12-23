<template>
  <!-- Grows with its lines but does not shrink while open: the page above makes room for this panel
       and would move with every picture of a series. -->
  <div
    ref="listRef"
    :style="{ minHeight: `${tallest}px` }"
    class="flex max-h-[50vh] flex-col gap-3 overflow-y-auto p-4"
    data-testid="activity-list"
  >
    <p v-if="!activities.length" class="text-sm text-content-muted">
      {{ t('components.statusBar.activity.nothing') }}
    </p>
    <div v-for="{ source, lines } in activities" :key="source" class="flex flex-col gap-2">
      <div v-for="(line, index) in lines" :key="index" :class="{ 'pl-3': index > 0 }">
        <p class="text-sm tabular-nums text-content">
          <span v-if="index === 0" class="text-content-muted">{{ source }} · </span>{{ line.text }}
        </p>
        <div
          v-if="line.percent !== null"
          class="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-3"
        >
          <div
            class="h-full rounded-full bg-accent transition-[width] duration-300"
            :style="{ width: `${line.percent}%` }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue';
import { useElementSize } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import { useActivityList } from '@/composables/useActivity';
import { useProgressStore } from '@/store/progressStore';
import { apiStore } from '@/store/store';
import signalRProgressService from '@/services/signalRprogressService';

const { t } = useI18n();
const progressStore = useProgressStore();
const store = apiStore();
const activities = useActivityList();

const listRef = ref(null);
const tallest = ref(0);
const { height } = useElementSize(listRef, undefined, { box: 'border-box' });
// Height 0 means the panel is closed
watch(height, (value) => (tallest.value = value ? Math.max(tallest.value, value) : 0));

// Without the hub nobody reports the end of a step. The server sends what is still running on every
// new connection, so the list is emptied when the connection drops, not after it is back.
const handleStatus = (status) => {
  if (status === 'Reconnecting' || status === 'Closed') progressStore.clearAll();
};

onMounted(() => {
  signalRProgressService.setStatusCallback(handleStatus);

  if (!signalRProgressService.isSignalRConnected()) {
    signalRProgressService.connect().catch((err) => {
      console.error('Failed to connect to progress service:', err);
    });
  }
});

// When the backend becomes reachable again (e.g. after an instance switch that
// disconnected all SignalR services), reconnect the progress service to the new IP.
watch(
  () => store.isBackendReachable,
  (reachable) => {
    if (reachable && !signalRProgressService.isSignalRConnected()) {
      console.log('[infoProgress] Backend reachable – reconnecting progress service');
      signalRProgressService.connect().catch((err) => {
        console.error('[infoProgress] Failed to reconnect progress service:', err);
      });
    }
  }
);

onUnmounted(() => {
  signalRProgressService.setStatusCallback(null);
});
</script>
