<template>
  <!-- Rows are rendered as siblings (on/off ports first, then value ports) so the
       parent decides the layout: stacked on the switch page, a grid in the status
       bar panel. -->
  <template v-for="(WritableSwitche, index) in store.switchInfo.WritableSwitches" :key="index">
    <div
      v-if="WritableSwitche.Maximum === 1.0"
      class="flex flex-row items-center justify-between gap-3 w-full bg-surface-2 rounded-chip px-3 py-2 min-h-touch"
    >
      <div class="min-w-0">
        <p class="text-sm font-medium text-content truncate md:text-base">
          {{ WritableSwitche.Name }}
        </p>
        <p class="text-xs text-content-faint truncate mt-0.5">
          {{ WritableSwitche.Description }}
        </p>
      </div>
      <!-- Show the polled hardware state (Value), not TargetValue: NINA only writes
           TargetValue on connect and when the switch is set through NINA itself, so it
           goes stale when another client (NINA UI, Alpaca proxy web UI) flips the port.
           Mirrors NINA's PowerValueConverter (Value > 0). -->
      <toggleButton
        @click="toggleSwitch(index)"
        :status-value="toggles.shown(index, WritableSwitche.Value > 0)"
        :pending="toggles.isPending(index)"
      />
    </div>
  </template>
  <template v-for="(WritableSwitche, index) in store.switchInfo.WritableSwitches" :key="index">
    <div
      v-if="WritableSwitche.Maximum > 1.0"
      class="flex flex-row items-center justify-between gap-3 w-full bg-surface-2 rounded-chip px-3 py-2 min-h-touch"
    >
      <div class="min-w-0">
        <p class="text-sm font-medium text-content truncate md:text-base">
          {{ WritableSwitche.Name }}
        </p>
        <p class="text-xs text-content-faint truncate mt-0.5">
          {{ WritableSwitche.Description }}
        </p>
      </div>
      <SetValue
        @blur="setValue(index, $event, WritableSwitche.Minimum, WritableSwitche.Maximum)"
        :store-value="WritableSwitche.Value"
        :min="WritableSwitche.Minimum"
        :max="WritableSwitche.Maximum"
      />
    </div>
  </template>
</template>
<script setup>
import { apiStore } from '@/store/store';
import apiService from '@/services/apiService';
import { reportBackendRefusal } from '@/utils/backendErrors';
import { useDeviceToggles } from '@/composables/useDeviceToggles';
import toggleButton from '@/components/helpers/toggleButton.vue';
import SetValue from '@/components/switch/SetValue.vue';

const store = apiStore();
const toggles = useDeviceToggles('switch', 'components.backendErrors.switchSet');

function toggleSwitch(index) {
  return toggles.toggle(
    index,
    () => store.switchInfo.WritableSwitches?.[index]?.Value > 0,
    (on) => apiService.setSwitch(index, on ? 1 : 0)
  );
}

async function setValue(id, value, valueMin, valueMax) {
  try {
    if (value < valueMin) {
      value = valueMin;
    }
    if (value > valueMax) {
      value = valueMax;
    }
    const response = await apiService.setSwitch(id, value);
    console.log('Value set: ', value);
    reportBackendRefusal(response, 'components.backendErrors.switchSet');
  } catch (error) {
    console.log('Error while setting the switch');
  }
}
</script>
