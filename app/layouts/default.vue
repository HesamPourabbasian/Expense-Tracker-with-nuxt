<script setup lang="ts">
const { user, fetchUser, logout } = useAuth()
const route = useRoute()

onMounted(async () => {
  if (!user.value) {
    await fetchUser()
  }
})

const navItems = [
  { to: '/dashboard', label: 'صفحه اصلی (داشبورد)', mobileLabel: 'داشبورد', icon: 'lucide:layout-dashboard' },
  { to: '/accounts', label: 'حساب‌های بانکی', mobileLabel: 'حساب', icon: 'lucide:landmark' },
  { to: '/cash', label: 'کیف پول نقدی', mobileLabel: 'نقدی', icon: 'lucide:wallet' },
  { to: '/debts', label: 'بدهی‌ها و مطالبات', mobileLabel: 'بدهی', icon: 'lucide:hand-coins' },
  { to: '/crypto', label: 'سبد دارایی رمزارز', mobileLabel: 'رمزارز', icon: 'tabler:currency-bitcoin' },
  { to: '/assets', label: 'طلا، سکه و ارز فیزیکی', mobileLabel: 'طلا و ارز', icon: 'lucide:coins' },
  { to: '/markets', label: 'قیمت ارز، سکه و طلا', mobileLabel: 'بازار', icon: 'lucide:trending-up' },
  { to: '/reports', label: 'گزارش‌ها، نمودار و جستجو', mobileLabel: 'گزارش‌ها', icon: 'lucide:bar-chart-3' },
  { to: '/planning', label: 'بودجه، اقساط و اهداف', mobileLabel: 'برنامه‌ریزی', icon: 'lucide:target' },
  { to: '/calendar', label: 'تقویم شمسی و رویدادها', mobileLabel: 'تقویم', icon: 'lucide:calendar-days' },
  { to: '/profile', label: 'پروفایل کاربری', mobileLabel: 'پروفایل', icon: 'lucide:user-cog' },
  { to: '/developer', label: 'درباره برنامه‌نویس', mobileLabel: 'برنامه‌نویس', icon: 'lucide:code' }
]

const currentSectionLabel = computed(() => {
  const active = navItems.find(item => isActive(item.to))
  return active?.label || 'نمای کلی'
})

function isActive(path: string) {
  return path === '/dashboard' ? route.path === '/dashboard' : route.path.startsWith(path)
}
</script>

<template>
  <div class="min-h-[calc(100dvh-2.25rem)] bg-[var(--canvas)] text-slate-900 dark:text-slate-100">
    <!-- Classic Portal Right Sidebar -->
    <aside class="hidden border-l border-[#23487a] dark:border-slate-800 bg-gradient-to-b from-[#4f81be] via-[#3c6eb0] to-[#2c5a97] dark:from-[#162742] dark:to-[#0e1a2d] text-white lg:fixed lg:bottom-0 lg:right-0 lg:top-9 lg:z-50 lg:flex lg:w-64 lg:flex-col shadow-md print:hidden">
      <!-- Top White Portal Emblem Box -->
      <div class="flex flex-col items-center justify-center border-b-2 border-[#7ba0ce] dark:border-slate-700 bg-gradient-to-b from-white to-[#eef4fb] dark:from-[#131e30] dark:to-[#0f172a] px-4 py-4 text-center">
        <NuxtLink to="/dashboard" class="flex flex-col items-center gap-2 group">
          <BrandLogo size="md" class="transition-transform group-hover:scale-105" />
          <div>
            <h1 class="text-sm font-extrabold text-[#14335c] dark:text-white">سامانه مدیریت مالی خرج‌یار</h1>
            <p class="text-[11px] font-semibold text-[#516680] dark:text-slate-400">حسابداری و کنترل نقدینگی</p>
          </div>
        </NuxtLink>
      </div>

      <!-- Classic Accordion Menu Header -->
      <div class="flex items-center justify-between border-b border-[#7aa2d4]/40 bg-[#274f86] dark:bg-[#0f1e35] px-3.5 py-2">
        <span class="text-xs font-bold text-white">منوی سامانه</span>
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1 rounded-[2px] border border-white/25 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-[#e6f0fc] hover:bg-white/20 hover:text-white transition"
        >
          <span>هوم‌پیج</span>
          <Icon name="lucide:arrow-left" class="h-2.5 w-2.5" />
        </NuxtLink>
      </div>

      <!-- Classic Bordered Stacked Menu Items -->
      <nav class="flex-1 space-y-1.5 overflow-y-auto p-2.5">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="group flex min-h-10 items-center justify-between rounded-[3px] border px-3 py-2 text-xs font-bold transition-all duration-200 ease-out active:scale-[0.99]"
          :class="isActive(item.to)
            ? 'bg-[#24384e] dark:bg-[#1e3a5f] text-[#ffd56b] border-[#112133] shadow-inner'
            : 'bg-[#dce8f7]/95 hover:bg-white text-[#14335c] border-[#7aa2d4] dark:bg-slate-800/90 dark:hover:bg-slate-800 dark:text-slate-200 dark:border-slate-700'"
        >
          <span class="flex items-center gap-2.5 min-w-0">
            <Icon
              :name="item.icon"
              class="h-4 w-4 shrink-0 transition-transform duration-200 ease-out"
              :class="isActive(item.to) ? 'text-[#ffd56b] scale-105' : 'text-[#2b5994] dark:text-primary-400 group-hover:scale-105'"
            />
            <span class="truncate">{{ item.label }}</span>
          </span>
          <Icon
            name="lucide:chevron-left"
            class="h-3.5 w-3.5 shrink-0 transition-all duration-200 ease-out"
            :class="isActive(item.to) ? 'opacity-100 -translate-x-0.5 text-[#ffd56b]' : 'opacity-65 group-hover:opacity-100 group-hover:-translate-x-0.5'"
          />
        </NuxtLink>
      </nav>

      <!-- Bottom User & Controls Strip -->
      <div class="border-t border-[#7aa2d4]/40 bg-[#244878] dark:bg-[#0b1526] p-3">
        <ClientOnly>
          <div class="flex items-center justify-between gap-2 rounded-[3px] border border-[#5e8ac2]/50 dark:border-slate-700 bg-[#1c3960] dark:bg-slate-900 p-2.5">
            <NuxtLink to="/profile" class="flex items-center gap-2.5 min-w-0 hover:opacity-90 transition">
              <UserAvatar :username="user?.username" :avatar="user?.avatar" size="sm" />
              <div class="min-w-0">
                <span class="block truncate text-xs font-bold text-white">{{ user?.username || 'کاربر' }}</span>
                <p class="text-[10px] text-[#bdd5f2]">پروفایل کاربری</p>
              </div>
            </NuxtLink>
            <div class="flex items-center gap-1 shrink-0">
              <ThemeToggle tone="dark" />
              <button @click="logout" class="icon-button h-8 w-8 text-[#d7e6f9] hover:bg-rose-600 hover:text-white hover:border-rose-700" title="خروج از سامانه">
                <Icon name="lucide:log-out" class="h-4 w-4" />
              </button>
            </div>
          </div>
        </ClientOnly>
      </div>
    </aside>

    <!-- Classic Mobile Header -->
    <header class="fixed inset-x-0 top-9 z-50 border-b border-[#23487a] bg-gradient-to-b from-[#4f81be] to-[#3464a1] dark:from-[#162742] dark:to-[#0f1b2e] text-white lg:hidden shadow-sm print:hidden">
      <div class="flex h-14 items-center justify-between px-3.5">
        <div class="flex items-center gap-2.5">
          <BrandLogo size="sm" />
          <div>
            <h1 class="text-sm font-extrabold leading-tight text-white">خرج‌یار</h1>
            <p class="text-[11px] font-semibold text-[#d7e6f9]">{{ currentSectionLabel }}</p>
          </div>
        </div>
        <div class="flex items-center gap-1">
          <ThemeToggle tone="dark" />
          <button @click="logout" class="icon-button h-8 w-8 text-[#dce8f7] hover:bg-rose-600 hover:text-white" title="خروج">
            <Icon name="lucide:log-out" class="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="min-h-[calc(100dvh-2.25rem)] pb-24 pt-14 lg:mr-64 lg:pb-8 lg:pt-0 print:min-h-0 print:m-0 print:p-0">
      <!-- Classic Breadcrumb Strip -->
      <div class="border-b border-[#c5d4e8] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828] px-4 py-2 sm:px-6 lg:px-8 print:hidden">
        <div class="mx-auto flex max-w-7xl items-center justify-between gap-2 text-xs font-semibold text-[#4a627d] dark:text-slate-400">
          <div class="flex items-center gap-1.5 min-w-0">
            <NuxtLink to="/dashboard" class="hover:text-[#14335c] dark:hover:text-white transition">داشبورد</NuxtLink>
            <span v-if="route.path !== '/dashboard'" class="text-[#8aa1bd]">›</span>
            <span v-if="route.path !== '/dashboard'" class="truncate font-bold text-[#14335c] dark:text-slate-200">{{ currentSectionLabel }}</span>
          </div>

          <NuxtLink
            to="/"
            class="inline-flex shrink-0 items-center gap-1.5 rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400 hover:border-[#4b7ebc] hover:bg-[#eef4fb] dark:hover:bg-slate-800 transition"
          >
            <Icon name="lucide:arrow-right" class="h-3 w-3" />
            <span>بازگشت به هوم‌پیج</span>
          </NuxtLink>
        </div>
      </div>

      <div class="p-4 sm:p-5 lg:p-6 print:p-0">
        <slot />
      </div>
    </main>

    <!-- Classic Mobile Bottom Bar -->
    <nav class="fixed inset-x-2 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-1 overflow-x-auto border border-[#8ab0dc] dark:border-slate-700 bg-[#eef4fb]/95 dark:bg-[#0f1828]/95 p-1 shadow-lg rounded-[4px] lg:hidden print:hidden">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="flex min-h-11 min-w-[4.25rem] flex-1 shrink-0 flex-col items-center justify-center gap-0.5 px-1.5 text-[11px] font-bold rounded-[3px] transition-all duration-200 ease-out active:scale-95"
        :class="isActive(item.to)
          ? 'bg-[#2c5d9b] text-white shadow-xs'
          : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'"
      >
        <Icon :name="item.icon" class="h-4 w-4" />
        <span>{{ item.mobileLabel }}</span>
      </NuxtLink>
    </nav>

    <Toast />
  </div>
</template>
