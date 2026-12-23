import { computed, watchEffect } from 'vue';
import { useOrientation } from '@/composables/useOrientation';
import { useSimpleMode } from '@/composables/useSimpleMode';
import { useSettingsStore } from '@/store/settingsStore';

/** The navigation with four areas. The simple mode has its own short list and wins. */
export function useAreaNavigation() {
  const settingsStore = useSettingsStore();
  const { active: simpleModeActive } = useSimpleMode();
  const { isLandscape } = useOrientation();
  const active = computed(() => settingsStore.areaNavigation === true && !simpleModeActive.value);
  // Held upright the bar lies at the bottom edge, below the status bar
  const atBottom = computed(() => active.value && !isLandscape.value);
  return { active, atBottom };
}

/** Tells the layout variables in tailwind.css where the bar is. Called once, in App.vue. */
export function useAreaNavigationClass() {
  const { atBottom } = useAreaNavigation();
  watchEffect(() => document.documentElement.classList.toggle('nav-bottom', atBottom.value));
}
