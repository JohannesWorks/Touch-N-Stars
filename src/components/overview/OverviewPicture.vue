<template>
  <!-- The newest saved picture; a tap opens it full size with zoom, loupe and histogram -->
  <div>
    <button
      type="button"
      class="relative flex min-h-32 w-full items-center justify-center overflow-hidden rounded-card border border-line bg-surface-1"
      :disabled="!url"
      data-testid="overview-picture"
      @click="viewerIndex = picture.index"
    >
      <img
        v-if="url"
        :src="url"
        :alt="$t('components.simpleMode.live.lastPicture')"
        class="max-h-56 w-full object-cover md:max-h-[60vh]"
      />
      <Spinner v-else-if="loading" class="text-accent" />
      <span v-else class="flex items-center gap-2 p-4 text-sm text-content-muted">
        <CameraIcon class="h-5 w-5 shrink-0" />
        {{ $t('components.overview.noPicture') }}
      </span>
      <span
        v-if="url"
        class="absolute bottom-2 left-2 right-2 w-fit max-w-full truncate rounded-chip bg-surface-1/90 px-2.5 py-1 text-xs text-content"
      >
        {{ caption }}
      </span>
    </button>
    <HistoryImageViewer
      v-model="viewerIndex"
      :order="order"
      :entries="store.imageHistoryInfo ?? []"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { CameraIcon } from '@heroicons/vue/24/outline';
import { apiStore } from '@/store/store';
import { useImagetStore } from '@/store/imageStore';
import HistoryImageViewer from '@/components/imageHistory/HistoryImageViewer.vue';
import Spinner from '@/components/helpers/Spinner.vue';
import { fmt } from '@/composables/useImagingQuality';
import { historyEntryKey, isHistoryEntryDeleted } from '@/utils/imageHistoryUtils';
import { latestPicture } from '@/utils/simpleMode';

const props = defineProps({ nowMs: { type: Number, required: true } });

const { t } = useI18n();
const store = apiStore();
const imageStore = useImagetStore();

const isDeleted = (entry, index) =>
  isHistoryEntryDeleted(entry, historyEntryKey(index, entry), imageStore.deletedHistoryKeys);
const picture = computed(() =>
  latestPicture({ preview: null, history: store.imageHistoryInfo, isDeleted })
);

// Full size: absolute history index, null = closed. Browsing goes from old to new.
const viewerIndex = ref(null);
const order = computed(() =>
  (store.imageHistoryInfo ?? []).flatMap((entry, index) =>
    entry && !isDeleted(entry, index) ? [index] : []
  )
);

// One at a time, the newest request wins; the old picture stays until the new one is there.
const url = ref(null);
const loading = ref(false);
let generation = 0;
watch(
  () => picture.value?.index ?? null,
  async (index) => {
    const own = ++generation;
    if (index === null) {
      url.value = null;
      loading.value = false;
      return;
    }
    loading.value = true;
    try {
      const loaded = await imageStore.getImageByIndex(index);
      if (own === generation && loaded) url.value = loaded;
    } catch (error) {
      console.error('[Overview] loading the last picture failed', error);
    } finally {
      if (own === generation) loading.value = false;
    }
  },
  { immediate: true }
);

const L = 'components.simpleMode.live';
const caption = computed(() => {
  const { entry, atMs } = picture.value ?? {};
  if (!entry) return '';
  const minutes = Math.floor((props.nowMs - atMs) / 60000);
  return [
    minutes < 1
      ? t(`${L}.justNow`)
      : minutes < 60
        ? t(`${L}.minutesAgo`, { minutes })
        : new Date(atMs).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }),
    entry.Filter,
    entry.HFR > 0 && t(`${L}.hfrValue`, { hfr: fmt(entry.HFR) }),
    entry.Stars > 0 && t(`${L}.starsValue`, { stars: entry.Stars }, entry.Stars),
  ]
    .filter(Boolean)
    .join(' · ');
});
</script>
