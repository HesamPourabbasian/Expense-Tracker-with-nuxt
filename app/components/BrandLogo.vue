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
    class="shrink-0 drop-shadow-sm"
    viewBox="0 0 64 64"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient :id="`ky-bg-${uid}`" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse">
        <stop offset="0%" style="stop-color: rgb(var(--primary-400))" />
        <stop offset="55%" style="stop-color: rgb(var(--primary-600))" />
        <stop offset="100%" style="stop-color: rgb(var(--primary-900))" />
      </linearGradient>
      <linearGradient :id="`ky-chart-${uid}`" x1="19" y1="39" x2="38" y2="27" gradientUnits="userSpaceOnUse">
        <stop offset="0%" style="stop-color: rgb(var(--primary-700))" />
        <stop offset="100%" style="stop-color: rgb(var(--primary-500))" />
      </linearGradient>
    </defs>

    <rect x="2" y="2" width="60" height="60" rx="16" :fill="`url(#ky-bg-${uid})`" />
    <rect x="3" y="3" width="58" height="58" rx="15" stroke="#FFFFFF" stroke-opacity="0.22" stroke-width="1.5" />

    <path d="M17 22C17 18.6863 19.6863 16 23 16H41C43.7614 16 46 18.2386 46 21V23H17V22Z" fill="#FFFFFF" fill-opacity="0.38" />
    <rect x="12" y="21" width="38" height="27" rx="7" fill="#FFFFFF" fill-opacity="0.97" />

    <path d="M18.5 39L24.5 33L29 36.5L35.5 29" :stroke="`url(#ky-chart-${uid})`" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    <path d="M31.5 29H35.5V33" :stroke="`url(#ky-chart-${uid})`" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />

    <rect x="38" y="30" width="15" height="9" rx="4.5" fill="#0F172A" />
    <circle cx="43.5" cy="34.5" r="2.3" fill="#FBBF24" />
  </svg>
</template>
