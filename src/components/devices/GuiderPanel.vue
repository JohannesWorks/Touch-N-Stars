<template>
  <div class="grid grid-cols-3 gap-2">
    <div v-for="axis in axes" :key="axis.label" class="tns-stat-tile min-w-0">
      <span class="tns-stat-label">{{ axis.label }}</span>
      <span class="tns-stat-value">{{ axis.value }}</span>
    </div>
  </div>
  <div class="flex flex-col gap-2">
    <ControlGuider />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import ControlGuider from '@/components/guider/ControlGuider.vue';
import { apiStore } from '@/store/store';

const store = apiStore();
const axes = computed(() => {
  const rms = store.guiderInfo.RMSError;
  // NINA keeps the last RMS after a stop, which would read as current
  const guiding = store.guiderInfo.State === 'Guiding';
  const value = (axis) =>
    guiding && Number.isFinite(axis?.Arcseconds) ? `${axis.Arcseconds.toFixed(2)}″` : '–';
  return [
    { label: 'RMS', value: value(rms?.Total) },
    { label: 'RA', value: value(rms?.RA) },
    { label: 'Dec', value: value(rms?.Dec) },
  ];
});
</script>
