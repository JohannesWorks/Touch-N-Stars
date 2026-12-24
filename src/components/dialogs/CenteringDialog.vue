<template>
  <CenteringRun v-bind="run">
    <template v-if="run.phase === 'running'">
      <SlewStopBar
        v-if="slewStop.visible.value"
        class="-m-1.5"
        :stopsSequence="slewStop.stopsSequence.value"
        :stopping="slewStop.stopping.value"
        @stop="stop"
      />
      <!-- The sequence holds the token of its own centering, the app cannot cancel that one -->
      <p v-else-if="sequenceStore.sequenceRunning" class="text-sm text-content-muted">
        {{ t('components.slewAndCenter.run.bySequence') }}
      </p>
      <button
        v-else
        type="button"
        class="tns-btn-secondary min-h-touch"
        :disabled="busy"
        @click="cancel"
      >
        {{ t('components.slewAndCenter.run.cancel') }}
      </button>
    </template>
    <button v-else type="button" class="tns-btn-secondary min-h-touch" @click="$emit('close')">
      {{ t('common.close') }}
    </button>
  </CenteringRun>
</template>

<script setup>
import { ref } from 'vue';
import { useI18n } from 'vue-i18n';
import CenteringRun from '@/components/mount/CenteringRun.vue';
import SlewStopBar from '@/components/mount/SlewStopBar.vue';
import { useSlewStop } from '@/composables/useSlewStop';
import { useDialogStore } from '@/store/dialogStore';
import { useSequenceStore } from '@/store/sequenceStore';

defineProps({
  // The values of useCenteringRun()
  run: { type: Object, required: true },
});
defineEmits(['close']);

const { t } = useI18n();
const dialogStore = useDialogStore();
const sequenceStore = useSequenceStore();
const slewStop = useSlewStop();
const busy = ref(false);

// N.I.N.A. takes several seconds to close its window after the stop
async function stop() {
  if (await slewStop.stop()) await dialogStore.dismissPlateSolvingDialog();
}

async function cancel() {
  busy.value = true;
  await dialogStore.closePlateSolvingDialog();
  busy.value = false;
}
</script>
