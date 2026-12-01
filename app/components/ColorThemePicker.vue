<script setup lang="ts">
const props = withDefaults(defineProps<{
  align?: 'left' | 'right'
  tone?: 'auto' | 'dark'
}>(), {
  align: 'left',
  tone: 'auto'
})

const { theme, accent, accentThemes, setTheme, setAccent } = useTheme()
const open = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const panelRef = ref<HTMLElement | null>(null)
const pos = reactive({ top: 0, left: 0, width: 256 })

function updatePosition() {
  if (!import.meta.client || !triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const width = Math.min(256, window.innerWidth - 24)
  const desiredLeft = props.align === 'right' ? rect.right - width : rect.left
  const left = Math.max(12, Math.min(desiredLeft, window.innerWidth - width - 12))
  const estimatedHeight = 330
  const top = rect.bottom + 8 + estimatedHeight > window.innerHeight
    ? Math.max(12, rect.top - estimatedHeight - 8)
    : rect.bottom + 8

  pos.top = top
  pos.left = left
  pos.width = width
}

function toggleOpen() {
  if (!open.value) {
    updatePosition()
    open.value = true
  } else {
    open.value = false
  }
}

onClickOutside(panelRef, () => {
  open.value = false
}, { ignore: [triggerRef] })

onKeyStroke('Escape', () => {
  open.value = false
})

if (import.meta.client) {
  useEventListener(window, 'resize', () => {
    if (open.value) updatePosition()
  })
  useEventListener(window, 'scroll', () => {
    if (open.value) updatePosition()
  }, { passive: true })
}

const activeSwatch = computed(() =>
  accentThemes.find(item => item.id === accent.value)?.swatch || '#2563eb'
)

const buttonClasses = computed(() =>
  props.tone === 'dark'
    ? 'text-slate-300 hover:text-white hover:bg-slate-800/80'
    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
)

const dotRingClasses = computed(() =>
  props.tone === 'dark'
    ? 'ring-slate-900'
    : 'ring-white dark:ring-slate-900'
)
</script>

<template>
  <div class="relative">
    <button
      ref="triggerRef"
      type="button"
      @click="toggleOpen"
      class="icon-button relative h-9 w-9 transition"
      :class="buttonClasses"
      title="تنظیم تم و رنگ برنامه"
      aria-label="تنظیم تم و رنگ برنامه"
    >
      <Icon name="lucide:palette" class="h-4 w-4" />
      <ClientOnly>
        <span
          class="absolute bottom-1.5 right-1.5 h-2 w-2 rounded-full ring-2"
          :class="dotRingClasses"
          :style="{ backgroundColor: activeSwatch }"
        />
      </ClientOnly>
    </button>

    <Teleport to="body">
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
          ref="panelRef"
          dir="rtl"
          class="fixed z-[80] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 shadow-2xl dark:ring-1 dark:ring-white/10"
          :style="{ top: `${pos.top}px`, left: `${pos.left}px`, width: `${pos.width}px` }"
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
    </Teleport>
  </div>
</template>
