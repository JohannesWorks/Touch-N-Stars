<template>
  <div class="filterwheel-page">
    <SubNav
      :items="[
        { name: t('components.filterwheel.title'), value: 'showFilterwheel' },
        { name: t('components.filterwheel.settings.title'), value: 'showSettings' },
      ]"
      v-model:activeItem="currentTab"
    />
    <div class="container py-4 flex items-center justify-center">
      <div class="container max-w-3xl">
        <h5 class="text-xl text-center font-bold text-white mb-4">
          {{ $t('components.filterwheel.title') }}
        </h5>
        <DeviceNotConnected
          v-if="!store.filterInfo.Connected && currentTab === 'showFilterwheel'"
          messageKey="components.filterwheel.please_connect_filterwheel"
          device="filter"
        />

        <Transition name="slide-in" mode="out-in">
          <div
            v-if="currentTab === 'showFilterwheel' && store.filterInfo.Connected"
            key="filterwheel-tab"
            class="mt-4 flex flex-col gap-3"
          >
            <FilterwheelPanel />
          </div>
        </Transition>

        <Transition name="slide-in" mode="out-in">
          <div v-if="currentTab === 'showSettings'" key="settings-tab">
            <div class="mt-4 tns-card p-0!">
              <div class="container pl-5 pb-5 pr-5">
                <div class="mt-5">
                  <FilterSettings />
                </div>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>
<script setup>
import DeviceNotConnected from '@/components/helpers/DeviceNotConnected.vue';
import { ref } from 'vue';
import FilterwheelPanel from '@/components/devices/FilterwheelPanel.vue';
import FilterSettings from '@/components/filterwheel/settings/FilterSettings.vue';
import SubNav from '@/components/SubNav.vue';
import { apiStore } from '@/store/store';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const store = apiStore();
const currentTab = ref('showFilterwheel');
</script>

<style scoped>
.slide-in-enter-active,
.slide-in-leave-active {
  transition: all 400ms cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-in-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.slide-in-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.slide-in-enter-to,
.slide-in-leave-from {
  opacity: 1;
  transform: translateX(0);
}
</style>
