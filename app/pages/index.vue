<script setup lang="ts">
definePageMeta({ layout: false })

const { user } = useAuth()

const entryHref = computed(() => (user.value ? '/dashboard' : '/login'))
const entryLabel = computed(() => (user.value ? 'ورود به داشبورد' : 'ورود به برنامه'))

const pageTitle = 'خرج‌یار | سامانه مدیریت مالی شخصی، حسابداری و کنترل بودجه'
const pageDescription =
  'مدیریت هوشمند هزینه‌ها، درآمدها، حساب‌های بانکی، کیف پول نقدی، طلا و سکه، ارز، رمزارز، بدهی‌ها و بودجه ماهانه با تقویم شمسی و گزارش‌های نموداری.'

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  robots: 'index, follow',
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogType: 'website',
  ogLocale: 'fa_IR',
  ogSiteName: 'خرج‌یار',
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'خرج‌یار',
        alternateName: 'KharjYar',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        inLanguage: 'fa-IR',
        description: pageDescription
      })
    }
  ]
})

const features = [
  {
    icon: 'lucide:landmark',
    title: 'حساب‌های بانکی و کیف پول نقدی',
    desc: 'ثبت درآمدها، هزینه‌ها، انتقال وجه بین حساب‌ها و نگهداری موجودی لحظه‌ای به ریال و تومان.'
  },
  {
    icon: 'lucide:coins',
    title: 'طلا، سکه، ارز و رمزارز',
    desc: 'محاسبه خودکار ارزش سبد دارایی‌های فیزیکی و رمزارزها بر اساس نرخ‌های مرجع بازار (TGJU).'
  },
  {
    icon: 'lucide:sparkles',
    title: 'بودجه، اقساط و اهداف پس‌انداز',
    desc: 'تعیین سقف بودجه برای هر دسته‌بندی، مدیریت اقساط دوره‌ای و پیگیری پیشرفت اهداف مالی.'
  },
  {
    icon: 'lucide:chart-no-axes-combined',
    title: 'گزارش‌های تحلیلی و خروجی CSV',
    desc: 'نمودارهای ماهانه و دسته‌بندی هزینه‌ها، تشخیص هزینه‌های غیرضروری و دریافت خروجی اکسل.'
  },
  {
    icon: 'lucide:calendar-days',
    title: 'تقویم شمسی و رویدادها',
    desc: 'ثبت رویدادها، سررسید چک‌ها و تعهدات مالی روی تقویم کامل شمسی با اعلان وضعیت.'
  },
  {
    icon: 'lucide:shield-check',
    title: 'حساب اختصاصی و امن',
    desc: 'هر کاربر پروفایل، دسته‌بندی‌ها و دیتابیس مجزای خود را با نشست امن و رمزنگاری‌شده دارد.'
  }
]

const previewItems = [
  { icon: 'lucide:landmark', label: 'حساب‌های بانکی و انتقال وجه', badge: 'آنلاین', tone: 'text-[#2c5d9b] dark:text-primary-400' },
  { icon: 'lucide:wallet', label: 'کیف پول نقدی و دسته‌بندی دلخواه', badge: 'شخصی‌سازی', tone: 'text-emerald-700 dark:text-emerald-400' },
  { icon: 'tabler:currency-bitcoin', label: 'سبد رمزارز و دارایی‌های طلا و ارز', badge: 'نرخ TGJU', tone: 'text-amber-600 dark:text-amber-400' },
  { icon: 'lucide:hand-coins', label: 'مدیریت بدهی‌ها، طلب‌ها و اقساط', badge: 'هوشمند', tone: 'text-rose-700 dark:text-rose-400' }
]
</script>

<template>
  <div class="min-h-[calc(100dvh-2.25rem)] bg-[var(--canvas)] text-slate-900 dark:text-slate-100 flex flex-col">
    <!-- Top Portal Header -->
    <header class="border-b border-[#b6c7dc] dark:border-slate-800 bg-gradient-to-b from-white to-[#eef4fb] dark:from-[#131e30] dark:to-[#0f172a] shadow-sm">
      <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <NuxtLink to="/" class="flex items-center gap-2.5" aria-label="صفحه اصلی خرج‌یار">
          <BrandLogo size="sm" />
          <div>
            <p class="text-sm font-extrabold text-[#14335c] dark:text-white leading-tight">خرج‌یار</p>
            <p class="text-[11px] font-semibold text-[#516680] dark:text-slate-400">سامانه مدیریت مالی شخصی</p>
          </div>
        </NuxtLink>

        <span class="hidden sm:inline-flex items-center gap-1.5 rounded-[2px] border border-[#c8d7e8] dark:border-slate-700 bg-white/80 dark:bg-slate-800 px-2.5 py-1 text-[11px] font-bold text-[#4a627d] dark:text-slate-300">
          <Icon name="lucide:calendar-days" class="h-3.5 w-3.5 text-[#2c5d9b] dark:text-primary-400" />
          <span>حسابداری شخصی و مدیریت دارایی</span>
        </span>
      </div>
    </header>

    <!-- Main Content -->
    <main class="flex-1">
      <!-- Hero Section -->
      <section aria-labelledby="hero-heading" class="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div class="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <!-- Copy & Single Primary CTA -->
          <div class="lg:col-span-7 space-y-5">
            <div class="inline-flex items-center gap-2 rounded-[2px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400">
              <span class="h-2 w-2 rounded-full bg-emerald-500" />
              <span>حسابداری شخصی · تقویم شمسی · چندکاربره</span>
            </div>

            <h1 id="hero-heading" class="text-2xl font-black leading-snug text-[#14335c] dark:text-white sm:text-3xl lg:text-4xl">
              کنترل کامل دخل‌وخرج، دارایی‌ها و بودجه شخصی در یک نگاه
            </h1>

            <p class="max-w-2xl text-sm leading-7 text-[#4a627d] dark:text-slate-300">
              با «خرج‌یار» حساب‌های بانکی، کیف پول نقدی، بدهی‌ها، طلا و سکه، رمزارزها و بودجه ماهانه‌تان را به‌صورت منظم و دقیق ثبت و تحلیل کنید — ساده، سریع و کاملاً فارسی.
            </p>

            <div class="pt-1">
              <NuxtLink
                :to="entryHref"
                class="inline-flex items-center gap-2 rounded-[2px] border border-[#244e86] bg-gradient-to-b from-[#3d72b8] to-[#2c5a98] px-6 py-3 text-sm font-extrabold text-white shadow-sm hover:from-[#467ec7] hover:to-[#3163a6] transition"
              >
                <Icon name="lucide:layout-dashboard" class="h-4 w-4" />
                <span>{{ entryLabel }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Classic Portal Preview Panel -->
          <aside aria-label="خلاصه امکانات سامانه" class="lg:col-span-5">
            <div class="classic-panel overflow-hidden">
              <div class="classic-panel-header">
                <span class="flex items-center gap-1.5">
                  <Icon name="lucide:shield-check" class="h-3.5 w-3.5" />
                  <span>امکانات کلیدی سامانه</span>
                </span>
                <span class="text-[11px] text-[#d7e6f9]">آماده استفاده</span>
              </div>

              <div class="divide-y divide-[#d4e0ee] dark:divide-slate-800 bg-white dark:bg-slate-900">
                <div
                  v-for="item in previewItems"
                  :key="item.label"
                  class="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div class="flex items-center gap-2.5 min-w-0">
                    <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#c3d3e6] dark:border-slate-700 bg-[#f4f8fc] dark:bg-slate-800" :class="item.tone">
                      <Icon :name="item.icon" class="h-4 w-4" />
                    </div>
                    <span class="truncate text-xs font-bold text-[#14335c] dark:text-slate-100">{{ item.label }}</span>
                  </div>
                  <span class="shrink-0 rounded-[2px] border border-[#c8d7e8] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-[#2c5d9b] dark:text-primary-400">
                    {{ item.badge }}
                  </span>
                </div>
              </div>

              <div class="border-t border-[#d4e0ee] dark:border-slate-800 bg-[#f6f9fd] dark:bg-slate-950/60 px-4 py-2.5 text-[11px] font-semibold text-[#516680] dark:text-slate-400">
                پشتیبانی کامل از حالت روشن، تاریک و نمایش موبایل
              </div>
            </div>
          </aside>
        </div>
      </section>

      <!-- Features Grid -->
      <section aria-labelledby="features-heading" class="mx-auto max-w-6xl px-4 pb-12 sm:px-6">
        <div class="classic-panel">
          <div class="classic-panel-header">
            <h2 id="features-heading" class="text-xs font-extrabold">چرا خرج‌یار؟</h2>
            <span class="text-[11px] text-[#d7e6f9]">همه ابزارهای مالی در یکجا</span>
          </div>

          <div class="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <article
              v-for="feat in features"
              :key="feat.title"
              class="rounded-[2px] border border-[#d4e0ee] dark:border-slate-800 bg-[#f9fbfe] dark:bg-slate-900/60 p-4 space-y-2"
            >
              <div class="flex items-center gap-2.5">
                <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400">
                  <Icon :name="feat.icon" class="h-4 w-4" />
                </div>
                <h3 class="text-xs font-extrabold text-[#14335c] dark:text-white">{{ feat.title }}</h3>
              </div>
              <p class="text-xs leading-6 text-[#516680] dark:text-slate-400">{{ feat.desc }}</p>
            </article>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="border-t border-[#c5d4e8] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828]">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-[#516680] dark:text-slate-400 sm:flex-row sm:px-6">
        <p class="font-semibold">سامانه مدیریت مالی شخصی خرج‌یار</p>
        <p class="text-[11px]">حسابداری شخصی، بودجه‌بندی و مدیریت دارایی‌ها</p>
      </div>
    </footer>
  </div>
</template>
