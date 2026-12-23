<template>
  <div v-if="store.switchInfo.ReadonlySwitches?.length" class="grid grid-cols-2 gap-2">
    <InfoSwitch />
  </div>
  <div class="grid gap-2">
    <ControlSwitch />
  </div>
</template>

<script setup>
import ControlSwitch from '@/components/switch/ControlSwitch.vue';
import InfoSwitch from '@/components/switch/InfoSwitch.vue';
import { apiStore } from '@/store/store';

const store = apiStore();
</script>
