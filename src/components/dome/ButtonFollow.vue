<template>
  <div
    class="flex flex-row w-full h-12 items-center min-w-28 border border-line-strong p-1 rounded-lg"
  >
    <label for="pixel-size" class="text-sm mr-3 mb-1 text-content-muted">
      {{ $t('components.dome.control.follow') }}
    </label>
    <toggleButton
      @click="toggleFollowDome"
      :status-value="toggles.shown('follow', store.domeInfo.IsFollowing)"
      :pending="toggles.isPending('follow')"
      class="ml-auto pr-2 justify-center"
    />
  </div>
</template>

<script setup>
import apiService from '@/services/apiService';
import { useDeviceToggles } from '@/composables/useDeviceToggles';
import toggleButton from '@/components/helpers/toggleButton.vue';
import { apiStore } from '@/store/store';

const store = apiStore();
const toggles = useDeviceToggles('dome', 'components.dome.control.errors.follow');

function toggleFollowDome() {
  return toggles.toggle(
    'follow',
    () => store.domeInfo.IsFollowing,
    (on) => apiService.domeAction(`set-follow?enabled=${on}`)
  );
}
</script>
