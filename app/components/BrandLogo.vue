<script setup lang="ts">
const props = withDefaults(defineProps<{
  size?: 'sm' | 'md' | 'lg'
}>(), {
  size: 'md'
})

const uid = useId()

const sizeClasses = computed(() => {
  if (props.size === 'sm') return 'h-9 w-9'
  if (props.size === 'lg') return 'h-16 w-16'
  return 'h-11 w-11'
})
</script>

<template>
  <svg
    :class="sizeClasses"
    class="shrink-0"
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`ky-classic-bg-${uid}`" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#5889C8" />
        <stop offset="55%" stop-color="#3568A8" />
        <stop offset="100%" stop-color="#1E477C" />
      </linearGradient>
    </defs>

    <rect x="2" y="2" width="60" height="60" rx="10" :fill="`url(#ky-classic-bg-${uid})`" stroke="#183A67" stroke-width="2" />
    <rect x="4" y="4" width="56" height="56" rx="8" stroke="#FFFFFF" stroke-opacity="0.25" stroke-width="1" />

    <path d="M17 22C17 19.2386 19.2386 17 22 17H41C43.7614 17 46 19.2386 46 22V23H17V22Z" fill="#DCE8F7" fill-opacity="0.5" />
    <rect x="12" y="21" width="38" height="26" rx="4" fill="#FFFFFF" />

    <path d="M18.5 39L24.5 33L29 36.5L35.5 29" stroke="#2B5994" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M31.5 29H35.5V33" stroke="#2B5994" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />

    <rect x="38" y="30" width="15" height="9" rx="3" fill="#1E3A5F" />
    <circle cx="43.5" cy="34.5" r="2.3" fill="#FBBF24" />
  </svg>
</template>
