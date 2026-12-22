<template>
  <div class="grid gap-1 xs:gap-2 xs:grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))]">
    <ButtonPark />
    <ButtonUnpark :lead="Boolean(store.mountIsParked)" />
    <ButtonHome />
    <ButtonSetAsPark />
    <ButtonSlewStop />
  </div>
  <div class="flex mt-4 justify-center items-center">
    <div class="w-3 mr-2 h-[1px] bg-line-strong"></div>
    <p class="text-xs">{{ $t('components.mount.control.trackingMode') }}</p>
    <div class="grow ml-2 h-[1px] bg-line-strong"></div>
  </div>
  <!-- Renders itself only while the mount is parked; the manual control below has its
       own overlay, so one notice per page is enough. -->
  <MountParkedNotice class="mt-2" />
  <!-- Auto-fit grid: fits as many >=4rem buttons per row as the card allows and
       wraps the rest to the next row, so the tracking modes never spill
       over the card edge on narrow screens. Each cell keeps a >=48px tap size.
       Stop sits below the grid, its label does not fit a cell. -->
  <div class="grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-2 mt-2">
    <ButtonTrackingMode />
  </div>
  <ButtonTrackingStop class="mt-2" />

  <div class="flex mt-4 justify-center items-center">
    <div class="w-3 mr-2 h-[1px] bg-line-strong"></div>
    <p class="text-xs">{{ $t('components.mount.control.reverse_axis') }}</p>
    <div class="grow ml-2 h-[1px] bg-line-strong"></div>
  </div>
  <div class="flex gap-x-2 mt-2">
    <ProfileToggle
      class="flex-1"
      labelKey="components.mount.settings.reverse_primary_axis"
      settingKey="TelescopeSettings-PrimaryReversed"
      :spread="false"
    />
    <ProfileToggle
      class="flex-1"
      labelKey="components.mount.settings.reverse_secondary_axis"
      settingKey="TelescopeSettings-SecondaryReversed"
      :spread="false"
    />
  </div>

  <div class="flex mt-4 justify-center items-center">
    <div class="w-3 mr-2 h-[1px] bg-line-strong"></div>
    <p class="text-xs">{{ $t('components.mount.control.manuellControl') }}</p>
    <div class="grow ml-2 h-[1px] bg-line-strong"></div>
  </div>
  <div>
    <moveAxis hideUnpark />
  </div>
</template>

<script setup>
import moveAxis from '@/components/mount/moveAxis.vue';
import ButtonSetAsPark from '@/components/mount/ButtonSetAsPark.vue';
import ButtonHome from '@/components/mount/ButtonHome.vue';
import ButtonUnpark from '@/components/mount/ButtonUnpark.vue';
import ButtonPark from '@/components/mount/ButtonPark.vue';
import ButtonSlewStop from '@/components/mount/ButtonSlewStop.vue';
import ButtonTrackingMode from '@/components/mount/ButtonTrackingMode.vue';
import ButtonTrackingStop from '@/components/mount/ButtonTrackingStop.vue';
import MountParkedNotice from '@/components/mount/MountParkedNotice.vue';
import ProfileToggle from '@/components/helpers/settings/ProfileToggle.vue';
import { apiStore } from '@/store/store';

const store = apiStore();
</script>
