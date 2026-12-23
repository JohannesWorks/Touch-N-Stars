<template>
  <button
    :class="labelled ? 'tns-btn-secondary' : 'tns-btn-secondary p-1!'"
    :aria-label="label"
    @click="pausResume"
  >
    <component
      :is="tppaStore.isPause ? PlayIcon : PauseIcon"
      :class="labelled ? 'size-5 shrink-0' : 'w-full h-full'"
    />
    <span v-if="labelled">{{ label }}</span>
  </button>
</template>
<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import websocketService from '@/services/websocketTppa';
import { useTppaStore } from '@/store/tppaStore';
import { PauseIcon, PlayIcon } from '@heroicons/vue/24/outline';

defineProps({ labelled: { type: Boolean, default: false } });

const { t } = useI18n();
const tppaStore = useTppaStore();
const label = computed(() =>
  t(tppaStore.isPause ? 'components.tppa.resume' : 'components.tppa.pause')
);

async function pausResume() {
  if (tppaStore.isPause) {
    //websocketService.sendMessage('resume-alignment');
    websocketService.sendMessage(
      JSON.stringify({
        Action: 'resume-alignment',
      })
    );
    console.log('Press resume');
    tppaStore.isPause = false;
  } else {
    //websocketService.sendMessage('pause-alignment');
    websocketService.sendMessage(
      JSON.stringify({
        Action: 'pause-alignment',
      })
    );
    tppaStore.isPause = true;
    console.log('Press Pause');
  }
}
</script>
