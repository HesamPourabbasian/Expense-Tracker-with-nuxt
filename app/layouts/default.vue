<script setup lang="ts">
const { user, fetchUser, logout } = useAuth()
const route = useRoute()

onMounted(async () => {
  if (!user.value) {
    await fetchUser()
  }
})

const navItems = [
  { to: '/', label: 'خانه', mobileLabel: 'خانه', icon: 'lucide:layout-dashboard' },
  { to: '/accounts', label: 'حساب‌ها', mobileLabel: 'حساب', icon: 'lucide:landmark' },
  { to: '/cash', label: 'نقدی', mobileLabel: 'نقدی', icon: 'lucide:wallet' },
  { to: '/debts', label: 'بدهی‌ها', mobileLabel: 'بدهی', icon: 'lucide:hand-coins' },
  { to: '/crypto', label: 'رمزارز', mobileLabel: 'رمزارز', icon: 'tabler:currency-bitcoin' }
]

const currentSectionLabel = computed(() => {
  const active = navItems.find(item => isActive(item.to))
  return active?.label || 'داشبورد'
})

function isActive(path: string) {
  return path === '/' ? route.path === '/' : route.path.startsWith(path)
}
</script>

<template>
  <div class="min-h-[calc(100dvh-2.25rem)] bg-[var(--canvas)] text-slate-900 dark:text-slate-100">
    <!-- Desktop Sidebar -->
    <aside class="hidden border-l border-slate-800/90 bg-[var(--sidebar-bg)] text-white lg:fixed lg:bottom-0 lg:right-0 lg:top-9 lg:z-50 lg:flex lg:w-64 lg:flex-col shadow-2xl shadow-slate-950/30 transition-colors duration-200">
      <div class="flex h-20 items-center justify-between border-b border-slate-800/80 px-5">
        <NuxtLink to="/" class="flex items-center gap-3 group">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-primary-400 text-white shadow-md shadow-primary-500/25 ring-1 ring-white/20 transition-transform group-hover:scale-105">
            <Icon name="lucide:wallet-cards" class="h-6 w-6" />
          </div>
          <div>
            <h1 class="text-base font-extrabold tracking-tight text-white">خرج‌یار</h1>
            <p class="text-[11px] font-medium text-primary-400/90">مدیریت هوشمند مالی</p>
          </div>
        </NuxtLink>
        <div class="flex items-center gap-1">
          <ColorThemePicker align="right" tone="dark" />
          <ThemeToggle tone="dark" />
        </div>
      </div>

      <div class="px-5 pt-5 pb-2">
        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-500">ناوبری اصلی</span>
      </div>

      <nav class="flex-1 space-y-1 px-3.5 pb-6">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group relative flex min-h-11 items-center justify-between px-3.5 text-sm font-medium rounded-xl transition-all duration-150"
          :class="isActive(item.to)
            ? 'bg-gradient-to-l from-primary-500/20 via-primary-500/10 to-transparent text-primary-300 font-bold border border-primary-500/25 shadow-sm'
            : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100'"
        >
          <span class="flex items-center gap-3">
            <Icon
              :name="item.icon"
              class="w-5 h-5 transition-transform duration-150 group-hover:scale-110"
              :class="isActive(item.to) ? 'text-primary-400' : 'text-slate-400 group-hover:text-slate-200'"
            />
            <span>{{ item.label }}</span>
          </span>
          <span
            v-if="isActive(item.to)"
            class="h-1.5 w-1.5 rounded-full bg-primary-400 shadow-sm"
          />
        </NuxtLink>
      </nav>

      <div class="border-t border-slate-800/80 p-4">
        <ClientOnly>
          <div class="flex items-center justify-between rounded-2xl bg-slate-900/90 border border-slate-800/90 p-3">
            <div class="flex items-center gap-3 min-w-0">
              <div class="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-500/20 text-primary-400 font-bold text-xs ring-1 ring-primary-500/30">
                {{ user?.username ? user.username.slice(0, 1).toUpperCase() : 'U' }}
                <span class="absolute -bottom-0.5 -left-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-900 bg-emerald-400" />
              </div>
              <div class="min-w-0">
                <span class="block truncate text-xs font-bold text-slate-100">{{ user?.username || 'کاربر' }}</span>
                <p class="text-[11px] text-slate-400">حساب فعال</p>
              </div>
            </div>
            <button @click="logout" class="icon-button h-8 w-8 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400" title="خروج از حساب">
              <Icon name="lucide:log-out" class="h-4 w-4" />
            </button>
          </div>
        </ClientOnly>
      </div>
    </aside>

    <!-- Mobile Header -->
    <header class="fixed inset-x-0 top-9 z-50 border-b border-slate-200/80 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 text-slate-900 dark:text-white lg:hidden transform-gpu backdrop-blur-md">
      <div class="flex h-16 items-center justify-between px-4">
        <div class="flex items-center gap-2.5">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary-600 to-primary-400 text-white shadow-sm">
            <Icon name="lucide:wallet-cards" class="h-5 w-5" />
          </div>
          <div>
            <h1 class="text-sm font-extrabold leading-tight text-slate-900 dark:text-white">خرج‌یار</h1>
            <p class="text-[11px] font-semibold text-primary-700 dark:text-primary-400">{{ currentSectionLabel }}</p>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <ColorThemePicker align="left" />
          <ThemeToggle />
          <button @click="logout" class="icon-button text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40" title="خروج">
            <Icon name="lucide:log-out" class="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="min-h-[calc(100dvh-2.25rem)] pb-28 pt-16 lg:mr-64 lg:pb-10 lg:pt-0">
      <div class="p-4 sm:p-6 lg:p-8 xl:p-10">
        <slot />
      </div>
    </main>

    <!-- Mobile Bottom Floating Navigation Dock -->
    <nav class="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 grid grid-cols-5 border border-slate-200/90 dark:border-slate-800/90 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md p-1.5 shadow-xl shadow-slate-900/10 dark:shadow-black/50 rounded-2xl lg:hidden transform-gpu">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="relative flex min-h-12 flex-col items-center justify-center gap-1 text-[11px] font-medium rounded-xl transition-all duration-150"
        :class="isActive(item.to)
          ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-400 font-bold shadow-xs'
          : 'text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'"
      >
        <Icon :name="item.icon" class="h-5 w-5" />
        <span>{{ item.mobileLabel }}</span>
      </NuxtLink>
    </nav>

    <Toast />
  </div>
</template>
