<template>
  <div class="space-y-6">
    <!-- Language Selection -->
    <div class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">
        {{ $t('components.settings.language') }}
      </h3>
      <select
        v-model="currentLanguage"
        @change="changeLanguage($event.target.value)"
        class="tns-select"
      >
        <option v-for="lang in languages" :key="lang.code" :value="lang.code">
          {{ lang.name }}
        </option>
      </select>
    </div>

    <!-- PINS simple mode: guided home page and a reduced navigation -->
    <div v-if="store.isPINS" class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">
        {{ $t('components.simpleMode.settings.title') }}
      </h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.simpleMode.settings.description') }}
        </p>
        <ToggleButton
          :statusValue="settingsStore.simpleMode?.enabled === true"
          @update:statusValue="onToggleSimpleMode"
        />
      </div>
      <p v-if="settingsStore.simpleMode?.enabled" class="text-xs text-content-faint">
        {{ $t('components.simpleMode.settings.navbarHint') }}
      </p>
    </div>

    <!-- Red light mode -->
    <div class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">{{ $t('components.settings.redLight.title') }}</h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.settings.redLight.description') }}
        </p>
        <ToggleButton :statusValue="redLight" @update:statusValue="redLight = $event" />
      </div>
      <p class="text-xs text-content-muted">{{ $t('components.settings.redLight.limits') }}</p>
    </div>

    <!-- Keep Screen Awake -->
    <div v-if="keepAwakeSupported" class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">
        {{ $t('components.settings.keepAwake.title') }}
      </h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.settings.keepAwake.description') }}
        </p>
        <ToggleButton
          :statusValue="settingsStore.keepAwakeEnabled"
          @update:statusValue="settingsStore.setKeepAwakeEnabled"
        />
      </div>
      <p class="text-xs text-content-muted">{{ $t('components.settings.keepAwake.auto') }}</p>
    </div>

    <!-- Local Wi-Fi Binding (Android only) -->
    <div class="tns-card flex flex-col gap-2 sm:gap-3" v-if="Capacitor.getPlatform() === 'android'">
      <h3 class="tns-section-title">
        {{ $t('components.settings.wifiBinding.title') }}
      </h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.settings.wifiBinding.description') }}
        </p>
        <ToggleButton
          :statusValue="settingsStore.wifiBindingEnabled"
          @update:statusValue="settingsStore.setWifiBindingEnabled($event)"
        />
      </div>
    </div>

    <!-- Touch Input Optimization -->
    <div class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">
        {{ $t('components.settings.input.title') }}
      </h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.settings.input.touchOptimized') }}
        </p>
        <ToggleButton
          :statusValue="settingsStore.touchOptimized"
          @update:statusValue="settingsStore.touchOptimized = $event"
        />
      </div>
    </div>

    <!-- Haptic Feedback (mobile only) -->
    <div
      class="tns-card flex flex-col gap-2 sm:gap-3"
      v-if="['android', 'ios'].includes(Capacitor.getPlatform())"
    >
      <h3 class="tns-section-title">
        {{ $t('components.settings.haptics.title') }}
      </h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.settings.haptics.description') }}
        </p>
        <ToggleButton
          :statusValue="settingsStore.hapticsEnabled"
          @update:statusValue="settingsStore.hapticsEnabled = $event"
        />
      </div>
    </div>

    <!-- Start page; the simple mode opens its own -->
    <div v-if="!simpleModeActive" class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">{{ $t('components.settings.startPage.title') }}</h3>
      <select
        v-model="settingsStore.startPage"
        class="tns-select"
        :aria-label="$t('components.settings.startPage.title')"
      >
        <option value="overview">{{ $t('nav.overview') }}</option>
        <option value="equipment">{{ $t('components.settings.startPage.equipment') }}</option>
      </select>
    </div>

    <!-- Navigation with four areas; the simple mode has its own -->
    <div v-if="!simpleModeActive" class="tns-card flex flex-col gap-2 sm:gap-3">
      <h3 class="tns-section-title">{{ $t('components.settings.areaNavigation.title') }}</h3>
      <div class="flex items-center justify-between">
        <p class="text-content text-sm mr-4">
          {{ $t('components.settings.areaNavigation.description') }}
        </p>
        <ToggleButton
          :statusValue="settingsStore.areaNavigation"
          data-testid="area-navigation"
          @update:statusValue="settingsStore.areaNavigation = $event"
        />
      </div>
    </div>

    <!-- The four areas have nothing to sort -->
    <NavbarCustomizationSettings v-if="simpleModeActive || !settingsStore.areaNavigation" />

    <StatusBarCustomizationSettings />
  </div>
</template>

<script setup>
import { ref, onMounted, watchEffect } from 'vue';
import { useI18n } from 'vue-i18n';
import { getAvailableLanguages, getBackendLanguageCode, setLocaleLanguage } from '@/i18n';
import apiService from '@/services/apiService';
import { useRedLight } from '@/composables/useRedLight';
import { useSimpleMode } from '@/composables/useSimpleMode';
import { useSettingsStore } from '@/store/settingsStore';
import { apiStore } from '@/store/store';
import { Capacitor } from '@capacitor/core';
import { useRouter } from 'vue-router';
import { isKeepAwakeSupported } from '@/composables/useKeepAwake';
import ToggleButton from '@/components/helpers/toggleButton.vue';
import NavbarCustomizationSettings from '@/components/settings/general/NavbarCustomizationSettings.vue';
import StatusBarCustomizationSettings from '@/components/settings/general/StatusBarCustomizationSettings.vue';

const { locale } = useI18n();
const settingsStore = useSettingsStore();
const store = apiStore();
const router = useRouter();
const { active: simpleModeActive } = useSimpleMode();
const { redLight } = useRedLight();

// Switching the simple mode on lands on its home page, so the change is visible at once.
function onToggleSimpleMode(enabled) {
  settingsStore.setSimpleModeEnabled(enabled);
  if (enabled) router.push('/start');
}

const currentLanguage = ref(settingsStore.getLanguage());
const languages = getAvailableLanguages();
const keepAwakeSupported = ref(false);

onMounted(async () => {
  keepAwakeSupported.value = await isKeepAwakeSupported();
});

watchEffect(() => {
  currentLanguage.value = locale.value;
});

// Watch language changes
const changeLanguage = async (newLanguage) => {
  const activeLanguage = await setLocaleLanguage(newLanguage);

  if (store.isPINS || store.checkVersionNewerOrEqual(store.currentTnsPluginVersion, '1.2.8.0')) {
    const backendCode = getBackendLanguageCode(activeLanguage);
    if (backendCode && store.isBackendReachable) {
      await apiService.setLanguage(backendCode);
    }
  }
};
</script>
