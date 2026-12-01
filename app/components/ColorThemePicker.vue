<script setup lang="ts">
const props = withDefaults(defineProps<{
  align?: 'left' | 'right'
}>(), {
  align: 'left'
})

const { theme, accent, accentThemes, setTheme, setAccent } = useTheme()
const open = ref(false)
const pickerRef = ref<HTMLElement | null>(null)

onClickOutside(pickerRef, () => {
  open.value = false
})

onKeyStroke('Escape', () => {
  open.value = false
})

const activeSwatch = computed(() =>
  accentThemes.find(item => item.id === accent.value)?.swatch || '#2563eb'
)
</script>

<template>
  <div ref="pickerRef" class="relative">
    <button
      type="button"
      @click="open = !open"
      class="icon-button relative h-9 w-9 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80 transition"
      title="تنظیم تم و رنگ برنامه"
      aria-label="تنظیم تم و رنگ برنامه"
    >
      <Icon name="lucide:palette" class="h-4 w-4" />
      <ClientOnly>
        <span
          class="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full ring-2 ring-white dark:ring-slate-900"
          :style="{ backgroundColor: activeSwatch }"
        />
      </ClientOnly>
    </button>

    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95 -translate-y-1"
      enter-to-class="opacity-100 scale-100 translate-y-0"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 scale-100 translate-y-0"
      leave-to-class="opacity-0 scale-95 -translate-y-1"
    >
      <div
        v-if="open"
        class="absolute top-11 z-[65] w-64 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-2xl dark:ring-1 dark:ring-white/10"
        :class="props.align === 'right' ? 'right-0' : 'left-0'"
      >
        <p class="mb-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">حالت نمایش</p>
        <div class="grid grid-cols-3 gap-1 rounded-xl bg-slate-100 dark:bg-slate-950 p-1 mb-3.5 border border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            @click="setTheme('light')"
            class="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition"
            :class="theme === 'light' ? 'bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Icon name="lucide:sun" class="h-3.5 w-3.5" />
            روشن
          </button>
          <button
            type="button"
            @click="setTheme('dark')"
            class="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition"
            :class="theme === 'dark' ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Icon name="lucide:moon" class="h-3.5 w-3.5" />
            تاریک
          </button>
          <button
            type="button"
            @click="setTheme('system')"
            class="flex items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-bold transition"
            :class="theme === 'system' ? 'bg-white dark:bg-slate-800 text-primary-600 dark:text-primary-400 shadow-xs' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
          >
            <Icon name="lucide:monitor" class="h-3.5 w-3.5" />
            سیستم
          </button>
        </div>

        <p class="mb-2 text-[11px] font-bold text-slate-500 dark:text-slate-400">تم رنگی برنامه</p>
        <div class="space-y-1">
          <button
            v-for="item in accentThemes"
            :key="item.id"
            type="button"
            @click="setAccent(item.id)"
            class="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-bold transition"
            :class="accent === item.id
              ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 ring-1 ring-primary-500/30'
              : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/70'"
          >
            <span class="flex items-center gap-2.5">
              <span class="h-4 w-4 rounded-full shadow-xs ring-1 ring-black/10 dark:ring-white/20" :style="{ backgroundColor: item.swatch }" />
              <span>{{ item.label }}</span>
            </span>
            <Icon v-if="accent === item.id" name="lucide:check" class="h-3.5 w-3.5 text-primary-600 dark:text-primary-400" />
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>
