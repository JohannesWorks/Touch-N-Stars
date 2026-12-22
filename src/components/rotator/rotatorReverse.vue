<template>
  <div
    class="flex flex-row items-center justify-between w-full border border-line-strong p-2 rounded-lg"
  >
    <label for="rotator-reverse" class="text-content-muted"> Reverse </label>
    <div>
      <toggleButton
        @click="reverseRotator"
        :status-value="toggles.shown('reverse', store.rotatorInfo.Reverse)"
        :pending="toggles.isPending('reverse')"
        class="pr-5 pl-5 justify-center"
      />
    </div>
  </div>
</template>
<script setup>
import { apiStore } from '@/store/store';
import apiService from '@/services/apiService';
import { useDeviceToggles } from '@/composables/useDeviceToggles';
import toggleButton from '../helpers/toggleButton.vue';

const store = apiStore();
const toggles = useDeviceToggles('rotator', 'components.backendErrors.switchSet');

function reverseRotator() {
  return toggles.toggle(
    'reverse',
    () => store.rotatorInfo.Reverse,
    (on) => apiService.rotatorAction(`reverse?reverseDirection=${on}`)
  );
}
</script>
