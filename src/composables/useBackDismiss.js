import { onBeforeUnmount, watch } from 'vue';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { dismissTopModal } from '@/composables/useModalEscape';

// While active the Android back button closes the topmost Modal instead of leaving the page below
// it. A dialog opened from a sheet goes first, then the sheet.
export function useBackDismiss(active) {
  let listener = null;
  function listen(on) {
    if (on) {
      if (Capacitor.getPlatform() === 'android') {
        listener ??= CapacitorApp.addListener('backButton', dismissTopModal);
      }
      return;
    }
    listener?.then((handle) => handle.remove());
    listener = null;
  }
  watch(active, listen, { immediate: true });
  onBeforeUnmount(() => listen(false));
}
