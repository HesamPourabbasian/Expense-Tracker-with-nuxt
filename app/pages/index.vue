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

const services = [
  {
    id: 'accounts',
    title: 'حساب‌های بانکی و انتقال وجه',
    icon: 'lucide:landmark',
    summary: 'مدیریت هم‌زمان چندین حساب بانکی، ثبت واریز و برداشت، انتقال وجه بین حساب‌ها و تنظیم موجودی واقعی با محاسبه خودکار.',
    metricLabel: 'پوشش بانک‌های کشور',
    metricValue: '۳۲+ بانک',
    bullets: ['ثبت تراکنش با دسته‌بندی دلخواه', 'نمایش هم‌زمان ریال و تومان', 'تشخیص هزینه‌های غیرضروری']
  },
  {
    id: 'cash',
    title: 'کیف پول نقدی و دسته‌بندی پویا',
    icon: 'lucide:wallet',
    summary: 'ثبت هزینه‌ها و درآمدهای نقدی روزمره با امکان افزودن و حذف دسته‌بندی‌های اختصاصی متناسب با سبک زندگی شما.',
    metricLabel: 'دسته‌بندی شخصی',
    metricValue: 'نامحدود',
    bullets: ['افزودن و حذف دسته‌بندی هزینه', 'انتخاب آیکون و رنگ اختصاصی', 'همگام با گزارش‌ها و بودجه']
  },
  {
    id: 'assets',
    title: 'سبد رمزارز، طلا، سکه و ارز',
    icon: 'lucide:coins',
    summary: 'ثبت خرید و فروش طلا، سکه، ارز فیزیکی و رمزارزها همراه با محاسبه سود/زیان و ارزش روز دارایی بر اساس نرخ مرجع TGJU.',
    metricLabel: 'منبع قیمت‌گذاری',
    metricValue: 'TGJU زنده',
    bullets: ['محاسبه میانگین قیمت خرید', 'رصد ارزش کل سبد به ریال', 'پشتیبانی از طلا، سکه، ارز و کریپتو']
  },
  {
    id: 'planning',
    title: 'بودجه ماهانه، اقساط و اهداف',
    icon: 'lucide:sparkles',
    summary: 'تعیین سقف بودجه برای هر دسته‌بندی هزینه، یادآوری و ثبت خودکار اقساط دوره‌ای و پیگیری پیشرفت اهداف پس‌انداز.',
    metricLabel: 'کنترل مخارج',
    metricValue: 'خودکار',
    bullets: ['هشدار نزدیک شدن به سقف بودجه', 'اجرای سریع اقساط و قبوض ماهانه', 'محاسبه درصد تحقق اهداف']
  },
  {
    id: 'reports',
    title: 'گزارش‌های تحلیلی و خروجی اکسل',
    icon: 'lucide:chart-no-axes-combined',
    summary: 'نمودارهای میله‌ای و دایره‌ای ماهانه، مقایسه درآمد و هزینه، جستجوی پیشرفته در تراکنش‌ها و خروجی CSV و JSON.',
    metricLabel: 'فرمت خروجی',
    metricValue: 'CSV / JSON',
    bullets: ['تحلیل سهم هر دسته‌بندی هزینه', 'محاسبه خالص دارایی کل', 'فیلتر بر اساس تاریخ شمسی و مبلغ']
  },
  {
    id: 'calendar',
    title: 'تقویم شمسی و رویدادهای مالی',
    icon: 'lucide:calendar-days',
    summary: 'نمای کامل ماهانه شمسی برای ثبت سررسید چک‌ها، اقساط و رویدادهای مهم مالی بدون جا انداختن هیچ تعهدی.',
    metricLabel: 'پشتیبانی تقویم',
    metricValue: '۱۰۰٪ شمسی',
    bullets: ['نمایش روزهای تعطیل و رویدادها', 'دسته‌بندی رویدادهای مالی و شخصی', 'یادآوری سررسید تعهدات']
  }
]

const activeServiceIndex = ref(0)
const activeService = computed(() => services[activeServiceIndex.value] ?? services[0]!)

const whyItems = [
  {
    icon: 'lucide:shield-check',
    title: 'حساب و دیتابیس مجزا برای هر کاربر',
    desc: 'هر کاربر با ثبت‌نام، فضای مالی اختصاصی خود را دارد و تمام داده‌ها با نشست امن محافظت می‌شوند.',
    offset: 'lg:mr-10'
  },
  {
    icon: 'lucide:trending-up',
    title: 'نرخ‌های یکپارچه و به‌روز بازار',
    desc: 'قیمت طلا، سکه، ارز و رمزارزها به‌صورت یکپارچه از مرجع TGJU دریافت و در سبد دارایی محاسبه می‌شوند.',
    offset: 'lg:mr-0'
  },
  {
    icon: 'lucide:tag',
    title: 'دسته‌بندی کاملاً قابل شخصی‌سازی',
    desc: 'دسته‌بندی‌های هزینه و درآمد ثابت نیستند؛ هر زمان می‌توانید دسته جدید بسازید یا موارد اضافی را حذف کنید.',
    offset: 'lg:mr-8'
  },
  {
    icon: 'lucide:check-circle-2',
    title: 'طراحی شده برای دسکتاپ و موبایل',
    desc: 'رابط کاربری فارسی و راست‌به‌چپ با پشتیبانی از حالت روشن و تاریک و منوی سریع موبایل.',
    offset: 'lg:mr-2'
  }
]

const testimonials = [
  {
    quote: 'قبلاً همه هزینه‌ها و بدهی‌ها را در چند فایل پراکنده یادداشت می‌کردم. الان حساب بانکی، نقدی، طلا و حتی بودجه ماهانه‌ام یکجا و دقیق جلوی چشمم است.',
    author: 'امیرحسین مرادی',
    role: 'کاربر سامانه خرج‌یار'
  },
  {
    quote: 'بخش تشخیص هزینه‌های غیرضروری و بودجه‌بندی ماهانه باعث شد آخر هر ماه دقیقاً ببینم کجا می‌توانم پس‌انداز بیشتری داشته باشم.',
    author: 'سارا کاظمی',
    role: 'طراح محصول و کاربر خرج‌یار'
  },
  {
    quote: 'یکپارچه بودن قیمت ارز و رمزارز با TGJU و تبدیل خودکار ریال و تومان خیلی کار را راحت کرده و محاسبه‌ها همیشه دقیق است.',
    author: 'مهدی رضایی',
    role: 'توسعه‌دهنده وب و کاربر خرج‌یار'
  }
]

const activeTestimonialIndex = ref(0)
const activeTestimonial = computed(() => testimonials[activeTestimonialIndex.value] ?? testimonials[0]!)

function prevTestimonial() {
  activeTestimonialIndex.value = (activeTestimonialIndex.value - 1 + testimonials.length) % testimonials.length
}

function nextTestimonial() {
  activeTestimonialIndex.value = (activeTestimonialIndex.value + 1) % testimonials.length
}
</script>

<template>
  <div class="min-h-screen bg-[#f7f9fd] dark:bg-[#091220] text-slate-900 dark:text-slate-100 flex flex-col">
    <!-- Hero Wrapper with Electric Blue Theme -->
    <div class="px-3 pt-3 sm:px-6 sm:pt-5">
      <section
        aria-labelledby="hero-heading"
        class="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#0f62fe] via-[#0b52db] to-[#0638a1] text-white shadow-xl"
      >
        <!-- Subtle Blueprint Grid Pattern -->
        <div
          class="pointer-events-none absolute inset-0 opacity-15"
          style="background-image: radial-gradient(circle at 1px 1px, rgba(255,255,255,0.45) 1px, transparent 0); background-size: 26px 26px;"
        />

        <!-- Top Navbar -->
        <header class="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8 sm:py-5">
          <NuxtLink to="/" class="flex items-center gap-2.5" aria-label="صفحه اصلی خرج‌یار">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 p-1 shadow-sm">
              <BrandLogo size="sm" />
            </div>
            <div>
              <p class="text-sm font-black tracking-tight text-white">خرج‌یار</p>
              <p class="text-[10px] font-semibold text-blue-100/90">مدیریت مالی شخصی</p>
            </div>
          </NuxtLink>

          <nav aria-label="ناوبری صفحه اصلی" class="hidden md:flex items-center gap-1 rounded-full border border-white/20 bg-white/10 p-1 backdrop-blur-sm text-xs font-bold">
            <a href="#hero-heading" class="rounded-full bg-white px-3.5 py-1.5 text-[#0947c4] shadow-xs">خانه</a>
            <a href="#about" class="rounded-full px-3.5 py-1.5 text-white/90 hover:bg-white/10 transition">درباره ما</a>
            <a href="#services" class="rounded-full px-3.5 py-1.5 text-white/90 hover:bg-white/10 transition">امکانات</a>
            <a href="#why-us" class="rounded-full px-3.5 py-1.5 text-white/90 hover:bg-white/10 transition">مزایا</a>
            <a href="#testimonials" class="rounded-full px-3.5 py-1.5 text-white/90 hover:bg-white/10 transition">نظرات</a>
          </nav>
        </header>

        <!-- Hero Body -->
        <div class="relative z-10 grid grid-cols-1 items-center gap-8 px-5 pb-10 pt-4 sm:px-8 sm:pb-12 lg:grid-cols-12">
          <!-- Headline & Single Primary CTA -->
          <div class="lg:col-span-5 space-y-5">
            <h1 id="hero-heading" class="text-3xl font-black leading-[1.3] tracking-tight sm:text-4xl">
              دخل‌وخرج شفاف.
              <br />
              آرامش مالی واقعی.
            </h1>

            <p class="text-xs leading-7 text-blue-100 sm:text-sm">
              حساب‌های بانکی، کیف پول نقدی، طلا و سکه، رمزارزها، بدهی‌ها و بودجه ماهانه را در یک سامانه یکپارچه، دقیق و کاملاً فارسی مدیریت کنید.
            </p>

            <!-- Single Primary CTA Button -->
            <div class="pt-1">
              <NuxtLink
                :to="entryHref"
                class="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-black text-[#0845bd] shadow-lg hover:bg-blue-50 active:scale-[0.99] transition"
              >
                <Icon name="lucide:layout-dashboard" class="h-4 w-4" />
                <span>{{ entryLabel }}</span>
              </NuxtLink>
            </div>
          </div>

          <!-- Center UI Dashboard Mockup (No People Photos) -->
          <div class="lg:col-span-4">
            <div class="rounded-2xl border border-white/25 bg-white/10 p-4 backdrop-blur-md shadow-2xl space-y-3">
              <div class="flex items-center justify-between border-b border-white/15 pb-2.5">
                <span class="text-xs font-extrabold text-white">نمای کلی دارایی‌ها</span>
                <span class="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-200">همگام‌سازی زنده</span>
              </div>

              <div class="rounded-xl bg-white p-3.5 text-slate-900 shadow-sm space-y-2.5">
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-bold text-slate-500">خالص ارزش دارایی کل</span>
                  <Icon name="lucide:trending-up" class="h-4 w-4 text-emerald-600" />
                </div>
                <p class="text-lg font-black text-[#0a44b8]">۱۸۴,۵۰۰,۰۰۰ تومان</p>
                <div class="grid grid-cols-3 gap-1.5 pt-1 text-center">
                  <div class="rounded-lg bg-blue-50 px-2 py-1.5">
                    <p class="text-[10px] font-bold text-slate-500">بانکی</p>
                    <p class="text-[11px] font-black text-[#0b52db]">۵۴٪</p>
                  </div>
                  <div class="rounded-lg bg-amber-50 px-2 py-1.5">
                    <p class="text-[10px] font-bold text-slate-500">طلا و ارز</p>
                    <p class="text-[11px] font-black text-amber-700">۳۱٪</p>
                  </div>
                  <div class="rounded-lg bg-emerald-50 px-2 py-1.5">
                    <p class="text-[10px] font-bold text-slate-500">رمزارز</p>
                    <p class="text-[11px] font-black text-emerald-700">۱۵٪</p>
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2 text-[11px]">
                <div class="rounded-xl bg-white/15 px-3 py-2">
                  <p class="text-blue-100">درآمد ماه جاری</p>
                  <p class="font-extrabold text-white mt-0.5">+۴۲,۰۰۰,۰۰۰ ت</p>
                </div>
                <div class="rounded-xl bg-white/15 px-3 py-2">
                  <p class="text-blue-100">هزینه ماه جاری</p>
                  <p class="font-extrabold text-white mt-0.5">-۱۹,۸۰۰,۰۰۰ ت</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Floating Highlights (Mirrors 1,240+ / 12+ cards) -->
          <div class="lg:col-span-3 flex flex-col justify-between gap-4">
            <div class="rounded-2xl bg-white p-4 text-slate-900 shadow-lg">
              <p class="text-2xl font-black text-[#0b52db]">۱۰۰٪</p>
              <p class="mt-0.5 text-xs font-extrabold text-slate-800">تفکیک دیتای هر کاربر</p>
              <p class="mt-1 text-[11px] leading-5 text-slate-500">حساب اختصاصی، دسته‌بندی‌های شخصی و نگهداری امن در PostgreSQL</p>
            </div>

            <div class="rounded-2xl border border-white/25 bg-white/10 p-4 backdrop-blur-sm">
              <div class="flex items-center justify-between">
                <p class="text-2xl font-black text-white">۱۲+</p>
                <Icon name="lucide:sparkles" class="h-5 w-5 text-blue-200" />
              </div>
              <p class="mt-1 text-xs font-bold text-blue-100">ماژول مالی یکپارچه</p>
              <p class="mt-0.5 text-[11px] text-blue-100/80">از تراکنش روزانه تا گزارش نموداری و تقویم شمسی</p>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Section 2: About Us with Flowing Blue Wave Curve -->
    <section id="about" class="relative overflow-hidden bg-white dark:bg-[#0d1728] py-16 sm:py-20">
      <!-- Flowing Blue Curved SVG Wave -->
      <svg
        class="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-44 text-[#0f62fe]/85"
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-40 40 C 240 20, 320 195, 640 175 C 980 155, 1120 45, 1480 95"
          stroke="currentColor"
          stroke-width="6"
          stroke-linecap="round"
        />
      </svg>

      <div class="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        <div class="mx-auto max-w-2xl text-center space-y-3">
          <p class="text-[11px] font-extrabold tracking-wide text-[#0b52db] dark:text-blue-400">درباره خرج‌یار</p>
          <h2 class="text-lg font-extrabold leading-relaxed text-slate-900 dark:text-white sm:text-2xl">
            مدیریت مالی دقیق، شفاف و بدون پیچیدگی. از ثبت مخارج روزمره تا رصد ارزش طلا، سکه، ارز و رمزارز در یک پورتال یکپارچه.
          </h2>
        </div>

        <!-- Two Floating UI Cards along the Blue Wave -->
        <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 max-w-3xl mx-auto">
          <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-md flex items-center gap-3.5">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0b52db] dark:text-blue-400">
              <Icon name="lucide:receipt" class="h-5 w-5" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between text-xs font-extrabold">
                <span>بودجه خوراک و رستوران</span>
                <span class="text-[#0b52db] dark:text-blue-400">۶۸٪</span>
              </div>
              <div class="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div class="h-full w-[68%] rounded-full bg-[#0f62fe]" />
              </div>
              <p class="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">مقایسه خودکار با تراکنش‌های بانکی و نقدی</p>
            </div>
          </div>

          <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-md flex items-center gap-3.5">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400">
              <Icon name="lucide:coins" class="h-5 w-5" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between text-xs font-extrabold">
                <span>نرخ مرجع بازار (TGJU)</span>
                <span class="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[10px] text-emerald-700 dark:text-emerald-400">به‌روز</span>
              </div>
              <p class="mt-1 text-[11px] text-slate-500 dark:text-slate-400">محاسبه خودکار ارزش سبد طلا، سکه، دلار و رمزارزها</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 3: Interactive Services / Features Split -->
    <section id="services" class="bg-[#f7f9fd] dark:bg-[#091220] py-16">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div class="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p class="text-[11px] font-extrabold text-[#0b52db] dark:text-blue-400">امکانات سامانه</p>
            <h2 class="mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
              دخل‌وخرج را کنترل کنید.
              <span class="text-[#0f62fe] dark:text-blue-400">آینده مالی را بسازید.</span>
            </h2>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">روی هر بخش کلیک کنید تا جزئیات آن نمایش داده شود</p>
        </div>

        <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <!-- Blue Interactive List -->
          <div class="lg:col-span-5 rounded-2xl bg-gradient-to-b from-[#0f62fe] to-[#0845bd] p-3 text-white shadow-lg space-y-1">
            <button
              v-for="(svc, idx) in services"
              :key="svc.id"
              type="button"
              class="flex w-full items-center justify-between rounded-xl px-4 py-3 text-right text-xs font-bold transition"
              :class="activeServiceIndex === idx
                ? 'bg-white/20 text-white shadow-xs font-extrabold'
                : 'text-blue-100/90 hover:bg-white/10'"
              @click="activeServiceIndex = idx"
            >
              <span class="flex items-center gap-2.5">
                <Icon :name="svc.icon" class="h-4 w-4 shrink-0" />
                <span>{{ svc.title }}</span>
              </span>
              <Icon
                v-if="activeServiceIndex === idx"
                name="lucide:arrow-left"
                class="h-4 w-4 shrink-0"
              />
            </button>
          </div>

          <!-- Visual Detail Card (Replaces Person Photo) -->
          <div class="lg:col-span-7">
            <div class="flex h-full flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-[#0e2244] via-[#133262] to-[#0b1b36] p-6 sm:p-8 text-white shadow-lg">
              <div class="space-y-4">
                <div class="flex items-center justify-between gap-3">
                  <div class="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 border border-white/20">
                    <Icon :name="activeService.icon" class="h-6 w-6 text-blue-200" />
                  </div>
                  <div class="rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-left">
                    <p class="text-[10px] text-blue-200">{{ activeService.metricLabel }}</p>
                    <p class="text-sm font-black text-white">{{ activeService.metricValue }}</p>
                  </div>
                </div>

                <h3 class="text-xl font-black">{{ activeService.title }}</h3>
                <p class="text-xs leading-7 text-blue-100/90 sm:text-sm">{{ activeService.summary }}</p>
              </div>

              <div class="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3 pt-5 border-t border-white/15">
                <div
                  v-for="bullet in activeService.bullets"
                  :key="bullet"
                  class="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-[11px] font-bold text-blue-50"
                >
                  <Icon name="lucide:check-circle-2" class="h-3.5 w-3.5 shrink-0 text-emerald-300" />
                  <span>{{ bullet }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 4: Why Choose Us (Staggered Cards) -->
    <section id="why-us" class="bg-white dark:bg-[#0d1728] py-16">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <!-- Left Heading & Visual Summary Card -->
          <div class="lg:col-span-5 space-y-5">
            <div>
              <p class="text-[11px] font-extrabold text-[#0b52db] dark:text-blue-400">مزایای خرج‌یار</p>
              <h2 class="mt-1 text-2xl font-black leading-snug text-slate-900 dark:text-white sm:text-3xl">
                حسابداری حرفه‌ای.
                <br />
                <span class="text-[#0f62fe] dark:text-blue-400">بدون پیچیدگی و استرس.</span>
              </h2>
            </div>

            <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#f7f9fd] dark:bg-slate-900 p-5 space-y-3">
              <div class="flex items-center gap-3">
                <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f62fe] text-white">
                  <Icon name="lucide:hand-coins" class="h-5 w-5" />
                </div>
                <div>
                  <p class="text-xs font-black text-slate-900 dark:text-white">کاهش مخارج غیرضروری</p>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">برچسب‌گذاری هزینه‌های قابل پس‌انداز در گزارش‌ها</p>
                </div>
              </div>
              <p class="text-xs leading-6 text-slate-600 dark:text-slate-300">
                با تفکیک خودکار مخارج ضروری و غیرضروری، در پایان هر ماه دقیقاً می‌دانید کدام دسته‌بندی‌ها بیشترین سهم از درآمد شما را مصرف کرده‌اند.
              </p>
            </div>
          </div>

          <!-- Right Staggered Feature Cards -->
          <div class="lg:col-span-7 space-y-3.5">
            <div
              v-for="item in whyItems"
              :key="item.title"
              :class="item.offset"
              class="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-sm transition hover:border-blue-300 dark:hover:border-blue-800"
            >
              <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0f62fe] text-white shadow-xs">
                <Icon :name="item.icon" class="h-5 w-5" />
              </div>
              <div>
                <h3 class="text-xs font-extrabold text-slate-900 dark:text-white sm:text-sm">{{ item.title }}</h3>
                <p class="mt-1 text-xs leading-6 text-slate-500 dark:text-slate-400">{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 5: Testimonials -->
    <section id="testimonials" class="bg-[#f7f9fd] dark:bg-[#091220] py-16">
      <div class="mx-auto max-w-4xl px-4 sm:px-6 text-center space-y-6">
        <div>
          <p class="text-[11px] font-extrabold text-[#0b52db] dark:text-blue-400">دیدگاه کاربران</p>
          <h2 class="mt-1 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
            تجربه استفاده از <span class="text-[#0f62fe] dark:text-blue-400">خرج‌یار</span>
          </h2>
        </div>

        <div class="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm text-right space-y-4">
          <div class="flex items-start justify-between gap-4">
            <p class="text-sm leading-8 font-semibold text-slate-700 dark:text-slate-200 sm:text-base">
              «{{ activeTestimonial.quote }}»
            </p>
            <Icon name="lucide:quote" class="h-8 w-8 shrink-0 text-[#0f62fe]/25" />
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <div>
              <p class="text-xs font-extrabold text-slate-900 dark:text-white">{{ activeTestimonial.author }}</p>
              <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ activeTestimonial.role }}</p>
            </div>

            <div class="flex items-center gap-2">
              <button
                type="button"
                aria-label="نظر قبلی"
                class="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                @click="prevTestimonial"
              >
                <Icon name="lucide:chevron-right" class="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="نظر بعدی"
                class="flex h-8 w-8 items-center justify-center rounded-full bg-[#0f62fe] text-white hover:bg-[#0b52db] transition"
                @click="nextTestimonial"
              >
                <Icon name="lucide:chevron-left" class="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section 6: Deep Navy Footer -->
    <footer class="relative overflow-hidden bg-[#06152c] text-white pt-12 pb-8">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        <div class="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-center">
          <div>
            <p class="text-lg font-black sm:text-xl">مدیریت مالی شفاف.</p>
            <p class="text-sm font-semibold text-blue-200">تصمیم‌گیری مطمئن برای امروز و فردای شما.</p>
          </div>
          <a
            href="#hero-heading"
            class="inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/15 transition"
          >
            <span>بازگشت به بالا</span>
          </a>
        </div>

        <div class="grid grid-cols-1 gap-8 sm:grid-cols-3 text-xs">
          <div class="space-y-2">
            <div class="flex items-center gap-2">
              <BrandLogo size="sm" />
              <span class="text-sm font-black">خرج‌یار</span>
            </div>
            <p class="leading-6 text-slate-400">
              سامانه جامع مدیریت مالی شخصی، حسابداری، رصد سبد دارایی و برنامه‌ریزی بودجه.
            </p>
          </div>

          <div class="space-y-2">
            <p class="font-extrabold text-white">بخش‌های صفحه</p>
            <ul class="space-y-1.5 text-slate-400">
              <li><a href="#about" class="hover:text-white transition">درباره خرج‌یار</a></li>
              <li><a href="#services" class="hover:text-white transition">امکانات سامانه</a></li>
              <li><a href="#why-us" class="hover:text-white transition">مزایا</a></li>
              <li><a href="#testimonials" class="hover:text-white transition">دیدگاه کاربران</a></li>
            </ul>
          </div>

          <div class="space-y-2">
            <p class="font-extrabold text-white">ویژگی‌های فنی</p>
            <p class="leading-6 text-slate-400">
              مبتنی بر Nuxt، PostgreSQL و Prisma با تفکیک کامل حساب‌های کاربری و پشتیبانی از تقویم شمسی.
            </p>
          </div>
        </div>

        <!-- Subtle Large Watermark & Copyright -->
        <div class="pt-4 border-t border-white/10 flex flex-col items-center justify-between gap-2 sm:flex-row text-[11px] text-slate-500">
          <span class="font-black tracking-widest text-white/10 text-2xl select-none">KHARJYAR</span>
          <span>© {{ new Date().getFullYear() }} خرج‌یار — سامانه مدیریت مالی شخصی</span>
        </div>
      </div>
    </footer>
  </div>
</template>
