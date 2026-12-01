<script setup lang="ts">
import { getAvatarPreset } from '#shared/utils/avatar'

const props = withDefaults(defineProps<{
  username?: string
  avatar?: string | null
  size?: 'sm' | 'md' | 'lg'
}>(), {
  username: '',
  avatar: null,
  size: 'md'
})

const preset = computed(() => getAvatarPreset(props.avatar))

const customImageSrc = computed(() => {
  if (props.avatar && props.avatar.startsWith('data:image/')) {
    return props.avatar
  }
  return preset.value?.imageSrc || null
})

const initialLetter = computed(() =>
  props.username ? props.username.slice(0, 1).toUpperCase() : 'U'
)

const sizeClasses = computed(() => {
  if (props.size === 'sm') return 'h-8 w-8 text-xs rounded-[3px] border'
  if (props.size === 'lg') return 'h-16 w-16 text-2xl rounded-[4px] border-2'
  return 'h-11 w-11 text-base rounded-[4px] border'
})
</script>

<template>
  <div
    class="flex shrink-0 items-center justify-center overflow-hidden border-[#7aa2d4] shadow-sm"
    :class="[
      sizeClasses,
      customImageSrc ? 'bg-[#eef4fb] dark:bg-slate-800' : `bg-gradient-to-b font-black ${preset?.gradientClass || 'from-[#4f81be] to-[#2c5a97]'} ${preset?.textClass || 'text-[#ffd56b]'}`
    ]"
  >
    <img
      v-if="customImageSrc"
      :src="customImageSrc"
      :alt="username || 'آواتار کاربر'"
      class="h-full w-full object-cover object-center"
    >
    <span v-else>{{ initialLetter }}</span>
  </div>
</template>
