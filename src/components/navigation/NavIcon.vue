<template>
  <!-- The icon of a navigation entry, colored by the state of its device. -->
  <span class="nav-icon">
    <component :is="icon" v-if="icon" class="icon force-visible" />
    <span v-else-if="id === 'camera'" class="camera-icon-wrapper">
      <!-- Exposure progress -->
      <svg v-if="store.cameraInfo.IsExposing" class="progress-ring" viewBox="0 0 36 36">
        <!-- Background Circle -->
        <path
          class="text-white/30 fill-none stroke-current stroke-[2.8]"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
        <!-- Progress Circle -->
        <path
          class="fill-none stroke-status-ok stroke-[2.8]"
          :style="{
            strokeDasharray: cameraStore.exposureProgress + ', 100',
            transform: 'rotate(-90deg)',
            transformOrigin: 'center',
            transition: cameraStore.exposureProgress > 0 ? 'stroke-dasharray 0.5s linear' : 'none',
          }"
          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
        />
      </svg>

      <CameraIcon class="icon camera-icon force-visible" :class="cameraColor" />
    </span>
    <LightBulbIcon v-else-if="id === 'flat'" class="icon force-visible" :class="flatColor" />
    <ListBulletIcon
      v-else-if="id === 'sequence'"
      class="icon force-visible"
      :class="{ 'text-status-ok': sequenceStore.sequenceRunning }"
    />
    <svg
      v-else-if="id === 'mount'"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="icon force-visible"
      :class="mountColor"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M6 21l6 -5l6 5" />
      <path d="M12 13v8" />
      <path
        d="M3.294 13.678l.166 .281c.52 .88 1.624 1.265 2.605 .91l14.242 -5.165a1.023 1.023 0 0 0 .565 -1.456l-2.62 -4.705a1.087 1.087 0 0 0 -1.447 -.42l-.056 .032l-12.694 7.618c-1.02 .613 -1.357 1.897 -.76 2.905z"
      />
      <path d="M14 5l3 5.5" />
    </svg>
    <svg
      v-else-if="id === 'dome'"
      fill="currentColor"
      height="24"
      width="24"
      viewBox="0 0 512 512"
      class="icon force-visible"
    >
      <path
        d="M256,114.383c-22.526,0-40.851,18.325-40.851,40.851s18.325,40.851,40.851,40.851s40.851-18.325,40.851-40.851
            S278.526,114.383,256,114.383z M256,179.745c-13.516,0-24.511-10.995-24.511-24.511c0-13.516,10.995-24.511,24.511-24.511
            s24.511,10.995,24.511,24.511C280.511,168.75,269.516,179.745,256.179.745z"
      />
      <path
        d="M495.66,283.234h-2.723v-38.128h2.723c4.512,0,8.17-3.658,8.17-8.17c0-4.512-3.658-8.17-8.17-8.17h-2.878
			c-2.027-60.223-26.424-116.55-69.243-159.369c-26.822-26.822-58.948-46.412-94.006-57.812V8.45c0-4.512-3.658-8.17-8.17-8.17
			c-3.999,0-7.322,2.876-8.026,6.671C294.802,2.366,275.583,0,256,0c-19.714,0-39.059,2.393-57.707,7.038
			c-1.154-3.113-4.141-5.337-7.655-5.337c-4.512,0-8.17,3.658-8.17,8.17v1.714c-35.06,11.399-67.184,30.989-94.008,57.812
			c-42.82,42.818-67.215,99.144-69.242,159.368H16.34c-4.512,0-8.17,3.658-8.17,8.17c0,4.512,3.658,8.17,8.17,8.17h2.723v38.128
			H16.34c-4.512,0-8.17,3.658-8.17,8.17c0,4.512,3.658,8.17,8.17,8.17h2.723V503.83c0,4.512,3.658,8.17,8.17,8.17h457.532
			c4.512,0,8.17-3.658,8.17-8.17V299.574h2.723c4.512,0,8.17-3.658,8.17-8.17C503.83,286.892,500.172,283.234,495.66,283.234z
			M198.809,23.874c18.248-4.903,37.417-7.534,57.191-7.534c19.774,0,38.944,2.631,57.191,7.534v41.487H198.809V23.874z
			M182.468,28.958v175.297c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17V81.702h114.383v122.553
			c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17V28.958C412.68,58.443,473.049,136.45,476.429,228.766H35.571
			C38.951,136.45,99.32,58.443,182.468,28.958z M247.83,495.66h-49.021V343.149h49.021V495.66z M313.191,495.66H264.17V343.149
			h49.021V495.66z M476.596,283.234h-367.66c-4.512,0-8.17,3.658-8.17,8.17c0,4.512,3.658,8.17,8.17,8.17h367.66V495.66H329.532
			V334.979c0-4.512-3.658-8.17-8.17-8.17H190.638c-4.512,0-8.17,3.658-8.17,8.17V495.66H35.404V299.574h40.851
			c4.512,0,8.17-3.658,8.17-8.17c0-4.512-3.658-8.17-8.17-8.17H35.404v-38.128h49.021v13.617c0,4.512,3.658,8.17,8.17,8.17
			s8.17-3.658,8.17-8.17v-13.617h49.021v13.617c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17v-13.617h49.021v13.617
			c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17v-13.617h49.021v13.617c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17
			v-13.617h49.021v13.617c0,4.512,3.658,8.17,8.17,8.17c4.512,0,8.17-3.658,8.17-8.17v-13.617h49.021V283.234z"
      />
      <path
        d="M354.043,359.489c-4.512,0-8.17,3.658-8.17,8.17v43.574c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17V367.66 
          C362.213,363.147,358.555,359.489,354.043,359.489z"
      />
      <path
        d="M157.957,359.489c-4.512,0-8.17,3.658-8.17,8.17v43.574c0,4.512,3.658,8.17,8.17,8.17s8.17-3.658,8.17-8.17V367.66
            C166.128,363.147,162.47,359.489,157.957,359.489z"
      />
    </svg>
    <svg v-else-if="id === 'filter'" viewBox="0 0 100 100" class="icon force-visible">
      <circle cx="50.0" cy="50.0" fill="currentColor" r="40.0" stroke="black" />
      <circle cx="70.0" cy="50.0" fill="black" r="5.0" />
      <circle cx="56.180339887498945" cy="69.02113032590307" fill="black" r="5.0" />
      <circle cx="33.819660112501055" cy="61.75570504584947" fill="black" r="5.0" />
      <circle cx="33.81966011250105" cy="38.24429495415054" fill="black" r="5.0" />
      <circle cx="56.180339887498945" cy="30.978869674096927" fill="black" r="5.0" />
    </svg>
    <svg
      v-else-if="id === 'rotator'"
      viewBox="0 0 16 16"
      fill="currentColor"
      class="icon force-visible"
    >
      <path
        d="M6 7L7 6L4.70711 3.70711L5.19868 3.21553C5.97697 2.43724 7.03256 2 8.13323 2C11.361 2 14 4.68015 14 7.93274C14 11.2589 11.3013 14 8 14C6.46292 14 4.92913 13.4144 3.75736 12.2426L2.34315 13.6569C3.90505 15.2188 5.95417 16 8 16C12.4307 16 16 12.3385 16 7.93274C16 3.60052 12.4903 0 8.13323 0C6.50213 0 4.93783 0.647954 3.78447 1.80132L3.29289 2.29289L1 0L0 1V7H6Z"
      />
    </svg>
    <svg
      v-else-if="id === 'guider'"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      class="icon force-visible"
      :class="{ 'text-status-ok': store.guiderInfo.State === 'Guiding' }"
    >
      <path stroke="none" d="M0 0h24v24H0z" fill="none" />
      <path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
      <path d="M12 3l0 4" />
      <path d="M12 21l0 -3" />
      <path d="M3 12l4 0" />
      <path d="M21 12l-3 0" />
      <path d="M12 12l0 .01" />
    </svg>
    <svg
      v-else-if="id === 'monitoring'"
      fill="currentColor"
      height="400px"
      width="400px"
      viewBox="-100 0 639.479 439.479"
      class="icon force-visible"
    >
      <g>
        <path
          d="m407.18,60.082h-374.882c-17.81,0-32.298,14.489-32.298,32.299v226.626c0,17.81 14.488,32.299 32.298,32.299h106.252l-12.162,13.091h-18.23c-4.143,0-7.5,3.358-7.5,7.5s3.357,7.5 7.5,7.5h223.162c4.143,0 7.5-3.358 7.5-7.5s-3.357-7.5-7.5-7.5h-18.23l-12.162-13.091h106.252c17.81,0 32.299-14.489 32.299-32.299v-226.626c0-17.81-14.49-32.299-32.299-32.299zm-392.18,250.422v-209.62h409.479v209.621h-409.479zm17.298-235.423h374.882c7.24,0 13.447,4.475 16.021,10.801h-406.924c2.575-6.325 8.781-10.801 16.021-10.801zm260.318,289.314h-145.754l12.162-13.091h121.43l12.162,13.091zm114.564-28.09h-374.882c-7.24,0-13.446-4.475-16.021-10.801h406.924c-2.575,6.325-8.781,10.801-16.021,10.801z"
        />
        <path
          d="m374.171,159.137c-9.064-9.064-23.814-9.065-32.879,0-4.392,4.391-6.811,10.23-6.811,16.44 0,3.34 0.721,6.562 2.051,9.52l-59.872,47.207c-6.806-3.618-15.042-3.618-21.847,0l-59.883-47.216c3.825-8.549 2.259-18.944-4.748-25.95-9.065-9.064-23.813-9.066-32.88,0-7.006,7.007-8.573,17.401-4.748,25.95l-59.883,47.216c-8.789-4.672-19.965-3.317-27.363,4.08-9.064,9.065-9.064,23.814 0,32.879 4.533,4.532 10.486,6.799 16.439,6.799 5.954,0 11.907-2.266 16.44-6.799 7.006-7.007 8.573-17.401 4.748-25.95l59.883-47.216c3.403,1.809 7.162,2.719 10.923,2.719 3.762,0 7.521-0.91 10.924-2.719l59.883,47.216c-3.825,8.549-2.259,18.944 4.748,25.95 4.533,4.533 10.485,6.798 16.44,6.798 5.952,0 11.907-2.266 16.439-6.798 0,0 0,0 0.001,0 7.006-7.007 8.572-17.401 4.747-25.95l59.884-47.216c3.403,1.809 7.162,2.719 10.924,2.719 5.953,0 11.906-2.266 16.439-6.799 9.065-9.065 9.065-23.815 0.001-32.88zm-286.591,99.519c-3.214,3.216-8.449,3.217-11.665,0-3.217-3.217-3.217-8.45 0-11.666 1.607-1.608 3.72-2.412 5.832-2.412 2.113,0 4.226,0.804 5.833,2.412 3.217,3.216 3.217,8.45 1.42109e-14,11.666zm80.329-77.246c-3.217-3.217-3.217-8.45 0-11.666 1.607-1.608 3.72-2.412 5.832-2.412 2.113,0 4.226,0.804 5.833,2.412 3.217,3.217 3.217,8.45 0,11.666-3.213,3.216-8.448,3.217-11.665,0zm103.661,77.246c-3.217,3.217-8.452,3.216-11.667,0-3.217-3.217-3.217-8.45 0-11.666 1.607-1.608 3.72-2.412 5.833-2.412 2.112,0 4.226,0.804 5.833,2.412 3.217,3.216 3.217,8.45 0.001,11.666zm91.993-77.246c-3.215,3.216-8.449,3.216-11.666,0-1.559-1.558-2.416-3.629-2.416-5.833 0-2.203 0.857-4.275 2.417-5.833 1.607-1.608 3.72-2.412 5.833-2.412 2.112,0 4.225,0.804 5.832,2.412 3.217,3.216 3.217,8.449 0,11.666z"
        />
      </g>
    </svg>
    <svg
      v-else-if="id === 'flats'"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      class="icon force-visible"
    >
      <path
        d="m5,5.5v-2c0-1.93,1.57-3.5,3.5-3.5h2c.276,0,.5.224.5.5s-.224.5-.5.5h-2c-1.379,0-2.5,1.121-2.5,2.5v2c0,.276-.224.5-.5.5s-.5-.224-.5-.5Zm18.5,7.5c-.276,0-.5.224-.5.5v2c0,1.379-1.121,2.5-2.5,2.5h-2c-.276,0-.5.224-.5.5s.224.5.5.5h2c1.93,0,3.5-1.57,3.5-3.5v-2c0-.276-.224-.5-.5-.5ZM20.5,0h-2c-.276,0-.5.224-.5.5s.224.5.5.5h2c1.379,0,2.5,1.121,2.5,2.5v2c0,.276.224.5.5.5s.5-.224.5-.5v-2c0-1.93-1.57-3.5-3.5-3.5Zm-2.949,13.567l-2.199-.225-1.026,2.03c-.227.453-.691.733-1.19.733-.058,0-.115-.004-.173-.011-.562-.073-1.017-.494-1.134-1.048l-.379-1.79L.854,23.854c-.098.098-.226.146-.354.146s-.256-.049-.354-.146c-.195-.195-.195-.512,0-.707l10.579-10.579-1.739-.345c-.26-.05-.497-.177-.686-.365-.202-.202-.336-.47-.377-.754-.081-.56.202-1.111.704-1.373l2.034-1.066-.227-2.209c-.046-.565.263-1.096.769-1.33.505-.232,1.109-.125,1.503.267l1.522,1.523,2.067-.981c.508-.232,1.111-.124,1.504.268.394.392.502.994.27,1.499l-.983,2.072,1.522,1.521c.396.396.502,1.003.266,1.508-.235.506-.774.806-1.324.766Z"
      />
    </svg>
    <LinkSlashIcon
      v-if="disconnected"
      class="absolute -bottom-2 -right-2 w-4 h-4 text-status-danger bg-surface-2 rounded-full p-0.5"
    />
  </span>
</template>

<script setup>
import { computed } from 'vue';
import {
  AdjustmentsVerticalIcon,
  CameraIcon,
  Cog6ToothIcon,
  EyeIcon,
  HomeIcon,
  InformationCircleIcon,
  LightBulbIcon,
  LinkIcon,
  LinkSlashIcon,
  ListBulletIcon,
} from '@heroicons/vue/24/outline';
import CameraFramingIcon from '@/components/icons/CameraFramingIcon.vue';
import CassiopeiaIcon from '@/components/icons/CassiopeiaIcon.vue';
import PinsIcon from '@/components/icons/PinsIcon.vue';
import { apiStore } from '@/store/store';
import { useCameraStore } from '@/store/cameraStore';
import { useSequenceStore } from '@/store/sequenceStore';

const props = defineProps({
  id: { type: String, required: true },
  // Icon a plugin brings along
  pluginIcon: { type: [Object, Function, String], default: null },
  disconnected: { type: Boolean, default: false },
});

const store = apiStore();
const cameraStore = useCameraStore();
const sequenceStore = useSequenceStore();

// Entries whose icon never changes; the others are drawn in the template.
const PLAIN_ICONS = {
  home: HomeIcon,
  overview: HomeIcon,
  equipment: LinkIcon,
  autofocus: EyeIcon,
  switch: AdjustmentsVerticalIcon,
  framing: CameraFramingIcon,
  skyview: CassiopeiaIcon,
  pins: PinsIcon,
  settings: Cog6ToothIcon,
  about: InformationCircleIcon,
};
const icon = computed(() => props.pluginIcon ?? PLAIN_ICONS[props.id]);

const cameraColor = computed(() => ({ 'text-status-ok': store.cameraInfo.IsExposing }));

const mountColor = computed(() => {
  if (!store.mountInfo.Connected) return '';
  if (store.mountInfo.AtPark) return 'text-status-danger';
  return store.mountInfo.TrackingEnabled ? 'text-status-ok' : 'text-status-warn';
});

const flatColor = computed(() => {
  if (store.flatdeviceInfo.LightOn) return 'text-status-warn';
  return store.flatdeviceInfo.CoverState === 'Closed' ? 'text-status-danger' : '';
});
</script>

<style scoped>
@reference '../../assets/tailwind.css';

.nav-icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

/* The Android WebView occasionally renders these icons invisible, hence the !important. */
.icon {
  @apply w-6 h-6 lg:w-7 lg:h-7;
  opacity: 1 !important;
  visibility: visible !important;
  display: block !important;
  transition: none !important;
  transform: translateZ(0);
  will-change: opacity, transform;
  animation: forceVisible 0.1s ease-out;
}

@keyframes forceVisible {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.camera-icon-wrapper {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.camera-icon {
  position: relative;
  z-index: 10;
}

.progress-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 50px;
  height: 50px;
  transform: translate(-50%, -50%);
}
</style>
