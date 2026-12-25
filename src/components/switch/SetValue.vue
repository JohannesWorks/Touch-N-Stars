<template>
  <NumberInputPicker
    v-model="localValue"
    labelKey="components.switch.value"
    :min="props.min"
    :max="props.max"
    :step="1"
    :decimalPlaces="2"
    :useDefaultSentinel="false"
    :inputId="inputId"
    @change="emitValue"
    @focus="editing = true"
    @blur="onBlur"
  />
</template>
<script setup>
import { ref, useId, watch } from 'vue';
import NumberInputPicker from '@/components/helpers/NumberInputPicker.vue';

const emit = defineEmits(['blur']);
const props = defineProps({
  storeValue: {
    type: Number,
    required: true,
  },
  min: {
    type: Number,
    required: true,
  },
  max: {
    type: Number,
    required: true,
  },
});
const inputId = `switch-value-${useId()}`;
const localValue = ref(props.storeValue);
const editing = ref(false);
let changed = false;

function emitValue() {
  changed = editing.value;
  emit('blur', localValue.value);
}

// The value also changes elsewhere (N.I.N.A., the device itself), but not below the typing finger
watch(
  () => props.storeValue,
  (value) => {
    if (!editing.value) localValue.value = value;
  }
);

function onBlur() {
  editing.value = false;
  // What was typed is on its way; without that, show what came in meanwhile
  if (!changed) localValue.value = props.storeValue;
  changed = false;
}
</script>
