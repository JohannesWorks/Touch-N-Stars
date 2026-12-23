<template>
  <infoCamera>
    <settingsCameraCooler
      v-if="store.cameraInfo.CanSetTemperature || store.cameraInfo.HasDewHeater"
      compact
    />
  </infoCamera>
</template>

<script setup>
import infoCamera from '@/components/camera/infoCamera.vue';
import settingsCameraCooler from '@/components/camera/settingsCameraCooler.vue';
import { apiStore } from '@/store/store';

const store = apiStore();
</script>
