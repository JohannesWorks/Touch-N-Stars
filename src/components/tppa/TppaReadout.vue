<template>
  <!-- Read from the tripod with both hands at the knobs: large, and each axis with its arrow -->
  <section
    class="flex flex-col gap-3"
    :class="{ 'opacity-70': !tppaStore.isRunning }"
    data-testid="tppa-readout"
  >
    <p v-if="!tppaStore.isRunning" class="text-sm text-content-muted">
      {{ $t('components.tppa.lastMeasurement') }}
    </p>
    <!-- The level colors the frame, not the number: the red light mode turns the alarm color dark -->
    <div class="tns-card border-2 p-4 text-center short:p-2" :class="levelBorder">
      <template v-if="tppaStore.showTotalError">
        <p class="text-sm font-semibold text-content-muted">
          {{ withoutColon($t('components.tppa.total_error')) }}
        </p>
        <p
          class="whitespace-nowrap text-6xl font-bold tabular-nums @3xl:text-8xl"
          :class="level === 'ok' ? 'text-status-ok' : 'text-content'"
        >
          {{ readoutValue(tppaStore.showTotalError) }}
        </p>
        <p
          v-if="level === 'ok'"
          class="mt-1 flex items-center justify-center gap-2 text-lg font-semibold text-status-ok"
        >
          <CheckCircleIcon class="size-7 shrink-0" />
          {{ $t('components.tppa.goodEnough') }}
        </p>
      </template>
      <TppaWaitingForValues v-else class="pt-3" />
      <TppaLastStatus class="mt-2 text-sm text-content-muted" />
    </div>

    <div v-if="tppaStore.showTotalError" class="grid grid-cols-2 gap-3">
      <div
        v-for="axis in axes"
        :key="axis.id"
        class="tns-card p-3 text-center short:grid short:grid-cols-[auto_1fr] short:items-center short:gap-x-2 short:p-2"
      >
        <p class="text-sm font-semibold text-content-muted short:col-span-2">{{ axis.label }}</p>
        <component
          :is="axis.icon"
          class="mx-auto size-24 text-accent short:size-16 @3xl:size-36"
          aria-hidden="true"
        />
        <div class="text-2xl font-bold text-content short:text-xl @3xl:text-4xl">
          <p>{{ axis.direction }}</p>
          <p class="whitespace-nowrap tabular-nums">{{ axis.value }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CheckCircleIcon,
} from '@heroicons/vue/24/solid';
import TppaLastStatus from '@/components/tppa/TppaLastStatus.vue';
import TppaWaitingForValues from '@/components/tppa/TppaWaitingForValues.vue';
import { useTppaStore } from '@/store/tppaStore';
import { correction, errorLevel, readoutValue } from '@/utils/tppaReadout';

const { t } = useI18n();
const tppaStore = useTppaStore();

const ICONS = {
  up: ArrowUpIcon,
  down: ArrowDownIcon,
  left: ArrowLeftIcon,
  right: ArrowRightIcon,
};
const LEVEL_BORDERS = {
  ok: 'border-status-ok',
  warn: 'border-status-warn',
  danger: 'border-status-danger',
};
// The labels were made for a line of text
const withoutColon = (label) => label.replace(/\s*[:：]\s*$/, '');

const level = computed(() => errorLevel(tppaStore.totalErrorDeg));
const levelBorder = computed(() => tppaStore.showTotalError && LEVEL_BORDERS[level.value]);

const axes = computed(() => {
  const { altitude, azimuth, azimuthLabel } = correction(tppaStore);
  return [
    {
      id: 'altitude',
      label: withoutColon(t('components.tppa.altitude_error')),
      icon: ICONS[altitude],
      direction: t(`components.tppa.${altitude}`),
      value: readoutValue(tppaStore.showAltitudeError),
    },
    {
      id: 'azimuth',
      label: withoutColon(t('components.tppa.azimuth_error')),
      icon: ICONS[azimuth],
      direction: t(`components.tppa.${azimuthLabel}`),
      value: readoutValue(tppaStore.showAzimuthError),
    },
  ];
});
</script>
