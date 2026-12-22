<template>
  <div class="grid grid-cols-2 gap-2">
    <router-link
      v-for="tile in tiles"
      :key="tile.key"
      :to="tile.to"
      class="tns-stat-tile min-w-0"
      :class="tile.warn ? 'tns-stat-tile-warn' : ''"
    >
      <span class="tns-stat-label">{{ tile.label }}</span>
      <span class="text-lg font-bold text-content tabular-nums">{{ tile.value }}</span>
      <SimpleHfrTrend v-if="tile.key === 'hfr'" bare />
      <span class="text-xs leading-tight text-content-muted">{{ tile.note }}</span>
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { apiStore } from '@/store/store';
import { useImagetStore } from '@/store/imageStore';
import SimpleHfrTrend from '@/components/simpleMode/SimpleHfrTrend.vue';
import { fmt, useImagingQuality } from '@/composables/useImagingQuality';
import { historyEntryKey, isHistoryEntryDeleted } from '@/utils/imageHistoryUtils';
import { latestPicture } from '@/utils/simpleMode';
import { formatDuration } from '@/utils/sequenceSimple';
import { clockIn } from '@/utils/sequenceProgress';

const props = defineProps({
  /** The enabled meridian flip triggers, null when the sequence is not known */
  triggers: { type: Array, default: null },
});

const { t } = useI18n();
const store = apiStore();
const imageStore = useImagetStore();
const {
  coolingQuality,
  coolingTarget,
  focusQuality,
  guideRms,
  guiding,
  guidingQuality,
  hfr,
  sensorTemp,
} = useImagingQuality();

// Clouds: the newest light frame has no HFR. The value of an earlier one must not pass for it.
const starless = computed(() => {
  const entry = latestPicture({
    preview: null,
    history: store.imageHistoryInfo,
    isDeleted: (item, index) =>
      isHistoryEntryDeleted(item, historyEntryKey(index, item), imageStore.deletedHistoryKeys),
  })?.entry;
  return entry?.ImageType === 'LIGHT' && !(entry.HFR > 0);
});

// Later than this the flip belongs to the next night
const FLIP_AHEAD_HOURS = 12;

// A tile only shows up when its device tells something.
const tiles = computed(() => {
  const list = [];
  if (store.guiderInfo.Connected) {
    const rms = guideRms.value?.total;
    list.push({
      key: 'guiding',
      to: '/guider',
      label: t('components.simpleMode.cockpit.explain.guiding.title'),
      value: rms ? `${fmt(rms)}″` : '–',
      // Guiding has started, but there is no value yet: that is not "not running"
      note:
        guidingQuality.value.word ??
        (guiding.value ? t('components.simpleMode.guiderState.Guiding') : guidingQuality.value.now),
      warn: guidingQuality.value.level === 'poor',
    });
  }
  list.push({
    key: 'hfr',
    to: '/seq-mon',
    label: t('components.simpleMode.cockpit.hfr'),
    value: hfr.value && !starless.value ? fmt(hfr.value.hfr) : '–',
    note: starless.value ? t('components.overview.noStars') : focusQuality.value.word,
    warn: !starless.value && focusQuality.value.level === 'poor',
  });
  const hours = Number(store.mountInfo.TimeToMeridianFlip);
  if (store.mountInfo.Connected && hours > 0 && hours < FLIP_AHEAD_HOURS) {
    const missing = props.triggers?.length === 0;
    list.push({
      key: 'flip',
      to: '/mount',
      label: t('components.overview.flip'),
      value: formatDuration(hours * 3600),
      note: missing
        ? t('components.overview.flipMissing')
        : t('components.overview.flipAt', { time: clockIn(hours * 3600) }),
      warn: missing,
    });
  }
  if (coolingTarget.value !== null) {
    list.push({
      key: 'cooling',
      to: '/camera',
      label: t('components.simpleMode.cockpit.explain.cooling.title'),
      value: `${fmt(sensorTemp.value, 1)} °C`,
      note: t('components.overview.coolingTarget', { temp: coolingTarget.value }),
      warn: coolingQuality.value.level === 'poor',
    });
  }
  return list;
});
</script>
