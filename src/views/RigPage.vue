<template>
  <!-- Everything that belongs to the rig: devices, tools, system and plugins. Reached from the
       navigation with four areas. -->
  <div class="mx-auto flex max-w-3xl flex-col gap-4">
    <header>
      <h1 class="text-xl font-bold text-content">{{ $t('nav.rig') }}</h1>
      <p v-if="summary" class="text-sm text-content-muted">{{ summary }}</p>
    </header>

    <SimpleRigCard v-if="problemDevices.length" problemsOnly />

    <section class="flex flex-col gap-1.5">
      <h2 class="tns-label">{{ $t('components.rigPage.devices') }}</h2>
      <ul class="rounded-card border border-line bg-surface-1 divide-y divide-line">
        <li v-for="device in devices" :key="device.id">
          <button
            type="button"
            class="rig-row"
            :data-testid="`rig-${device.id}`"
            @click="openDevice(device)"
          >
            <NavIcon :id="device.id" :disconnected="!device.connected" class="shrink-0" />
            <span class="min-w-0 flex-1 font-semibold text-content">{{ $t(device.labelKey) }}</span>
            <span class="min-w-0 max-w-[50%] truncate text-sm text-content-muted">
              {{ device.connected ? device.name : $t('components.rigPage.notConnected') }}
            </span>
            <ChevronRightIcon class="h-5 w-5 shrink-0 text-content-faint" />
          </button>
        </li>
        <li>
          <router-link to="/equipment" class="rig-row" data-testid="rig-equipment">
            <NavIcon id="equipment" class="shrink-0" />
            <span class="min-w-0 flex-1 font-semibold text-content">
              {{ $t('components.rigPage.equipment') }}
            </span>
            <ChevronRightIcon class="h-5 w-5 shrink-0 text-content-faint" />
          </router-link>
        </li>
      </ul>
    </section>

    <section v-for="group in groups" :key="group.id" class="flex flex-col gap-1.5">
      <h2 class="tns-label">{{ $t(`components.rigPage.${group.id}`) }}</h2>
      <ul class="rounded-card border border-line bg-surface-1 divide-y divide-line">
        <li v-for="item in group.items" :key="item.id">
          <component
            :is="item.to ? RouterLink : 'button'"
            :to="item.to"
            :type="item.to ? undefined : 'button'"
            class="rig-row"
            :data-testid="`rig-${item.id}`"
            @click="item.run?.()"
          >
            <NavIcon :id="item.id" :pluginIcon="item.icon" class="shrink-0" />
            <span class="min-w-0 flex-1 font-semibold text-content break-words">
              {{ item.labelKey ? $t(item.labelKey) : item.label }}
            </span>
            <ChevronRightIcon class="h-5 w-5 shrink-0 text-content-faint" />
          </component>
        </li>
      </ul>
    </section>

    <AboutModal v-if="showAbout" :version="version" @close="showAbout = false" />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRouter } from 'vue-router';
import { ChevronRightIcon } from '@heroicons/vue/24/outline';
import NavIcon from '@/components/navigation/NavIcon.vue';
import SimpleRigCard from '@/components/simpleMode/SimpleRigCard.vue';
import AboutModal from '@/components/status/AboutModal.vue';
import { useEquipmentConnection } from '@/composables/useEquipmentConnection';
import { useAllNavItems } from '@/composables/useNavItems';
import { useDeviceSheetStore } from '@/store/deviceSheetStore';
import { apiStore } from '@/store/store';
import { DEVICES } from '@/utils/deviceSheets';
import { rigEntries } from '@/utils/navAreas';
import version from '@/version';

const { t } = useI18n();
const router = useRouter();
const store = apiStore();
const deviceSheet = useDeviceSheetStore();
const { equipmentToConnect, isDeviceConnected, problemDevices } = useEquipmentConnection();
const allItems = useAllNavItems();
const showAbout = ref(false);

// The devices of this rig. While the profile is not known, all there could be.
const devices = computed(() =>
  DEVICES.map((device) => ({
    ...device,
    connected: Boolean(store[device.infoKey].Connected),
    name: store[device.infoKey].Name || store[device.infoKey].DisplayName || '',
  })).filter(
    ({ connected, apiName }) =>
      connected ||
      store.profileStatus !== 'ready' ||
      equipmentToConnect.value.some((entry) => entry.apiName === apiName)
  )
);
const summary = computed(() => {
  const total = equipmentToConnect.value.length;
  if (store.profileStatus !== 'ready' || !total) return '';
  const connected = equipmentToConnect.value.filter(({ apiName }) => isDeviceConnected(apiName));
  return t('components.simpleMode.steps.connect.summary', { connected: connected.length, total });
});

function openDevice(device) {
  if (device.hasSheet) deviceSheet.open(device.id);
  else router.push(device.to);
}

const polarAlignment = {
  id: 'polar',
  labelKey: 'components.simpleMode.steps.polar.title',
  to: '/mount',
  run: () => (store.mount.currentTab = 'showTppa'),
};
const groups = computed(() => {
  const { tools, system } = rigEntries(allItems.value);
  return [
    { id: 'tools', items: [polarAlignment, ...tools] },
    {
      id: 'system',
      items: system.map((item) =>
        item.id === 'about' ? { ...item, run: () => (showAbout.value = true) } : item
      ),
    },
  ];
});
</script>

<style scoped>
@reference '../assets/tailwind.css';

.rig-row {
  @apply flex min-h-13 w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-surface-2;
}
</style>
