<template>
  <!-- The four areas at the bottom edge of a phone, where the thumb is -->
  <div
    class="fixed bottom-0 left-0 right-0 z-navigation flex border-t border-line bg-surface-1 pb-[env(safe-area-inset-bottom,0px)]"
    data-testid="nav-areas"
  >
    <router-link
      v-for="item in items"
      :key="item.id"
      :to="item.to"
      activeClass=""
      exactActiveClass=""
      class="nav-button-area flex h-(--bottom-nav-height) min-w-0 flex-1 flex-col items-center justify-center gap-0.5"
      :class="item.id === activeId ? 'text-content' : 'text-content-muted'"
      :aria-current="item.id === activeId ? 'page' : undefined"
      data-haptic="light"
      @click="$emit('select', item)"
    >
      <span
        class="flex h-8 w-15 items-center justify-center rounded-full"
        :class="{ 'bg-accent-action/80 text-white': item.id === activeId }"
      >
        <NavIcon :id="item.id" />
      </span>
      <span class="max-w-full truncate px-1 text-xs font-semibold">{{ $t(item.labelKey) }}</span>
    </router-link>
  </div>
</template>

<script setup>
import NavIcon from './NavIcon.vue';

defineProps({
  items: { type: Array, required: true },
  activeId: { type: String, default: null },
});
defineEmits(['select']);
</script>
