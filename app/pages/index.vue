<script setup lang="ts">
definePageMeta({ layout: false })

const { user } = useAuth()
const requestUrl = useRequestURL()

const entryHref = computed(() => (user.value ? '/dashboard' : '/login'))
const entryLabel = computed(() => (user.value ? 'ورود به داشبورد' : 'ورود به برنامه'))
const persianYear = computed(() =>
  new Intl.DateTimeFormat('fa-IR-u-ca-persian', { year: 'numeric' }).format(new Date())
)

const mobileMenuOpen = ref(false)

const pageTitle = 'خرج‌یار | سامانه هوشمند مدیریت مالی شخصی، حسابداری و کنترل بودجه'
const pageDescription =
  'مدیریت یکپارچه حساب‌های بانکی، کیف پول نقدی، طلا و سکه، ارز، رمزارز، بدهی‌ها، بودجه ماهانه و اقساط با تقویم شمسی و نرخ زنده TGJU.'

useSeoMeta({
  title: pageTitle,
  description: pageDescription,
  robots: 'index, follow',
  ogTitle: pageTitle,
  ogDescription: pageDescription,
  ogType: 'website',
  ogLocale: 'fa_IR',
  ogSiteName: 'خرج‌یار',
  ogUrl: requestUrl.href,
  twitterCard: 'summary_large_image',
  twitterTitle: pageTitle,
  twitterDescription: pageDescription
})

useHead({
  meta: [
    {
      name: 'keywords',
      content: 'مدیریت مالی شخصی, حسابداری شخصی, ثبت هزینه, بودجه بندی, تقویم شمسی, محاسبه سبد طلا و سکه, پورتفولیو رمزارز, خرج یار'
    }
  ],
  link: [
    { rel: 'canonical', href: `${requestUrl.origin}/` }
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'خرج‌یار',
        alternateName: 'KharjYar Personal Finance',
        url: `${requestUrl.origin}/`,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        inLanguage: 'fa-IR',
        description: pageDescription,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'IRR'
        },
        featureList: [
          'مدیریت حساب‌های بانکی و کیف پول نقدی',
          'سبد دارایی طلا، سکه، ارز و رمزارز با نرخ مرجع TGJU',
          'بودجه‌بندی ماهانه، اقساط دوره‌ای و اهداف پس‌انداز',
          'دسته‌بندی‌های قابل افزودن و حذف برای هر کاربر',
          'گزارش‌های نموداری و خروجی اکسل CSV و JSON',
          'تقویم شمسی و مدیریت رویدادهای مالی'
        ]
      })
    }
  ]
})

const services = [
  {
    id: 'accounts',
    title: 'حساب‌های بانکی و انتقال وجه',
    icon: 'lucide:landmark',
    subtitle: 'ثبت درآمد و هزینه، کارت‌به‌کارت و تنظیم موجودی واقعی با پشتیبانی از ۳۲ بانک کشور.',
    badge: '۳۲+ بانک',
    highlight: '۱۸۴,۵۰۰,۰۰۰ تومان',
    highlightLabel: 'جمع کل موجودی حساب‌ها'
  },
  {
    id: 'cash',
    title: 'کیف پول نقدی و دسته‌بندی دلخواه',
    icon: 'lucide:wallet',
    subtitle: 'کنترل مخارج نقدی روزمره همراه با قابلیت افزودن و حذف آزادانه دسته‌بندی‌های هزینه.',
    badge: 'دسته‌بندی پویا',
    highlight: 'شخصی‌سازی کامل',
    highlightLabel: 'دسته‌بندی‌های اختصاصی شما'
  },
  {
    id: 'assets',
    title: 'طلا، سکه، ارز و سبد رمزارز',
    icon: 'lucide:coins',
    subtitle: 'ارزش‌گذاری لحظه‌ای سبد دارایی‌های فیزیکی و کریپتو بر اساس نرخ یکپارچه TGJU.',
    badge: 'نرخ زنده TGJU',
    highlight: '+۲۴.۸٪ رشد',
    highlightLabel: 'بازده سبد سرمایه‌گذاری'
  },
  {
    id: 'planning',
    title: 'بودجه ماهانه، اقساط و اهداف',
    icon: 'lucide:sparkles',
    subtitle: 'تعیین سقف بودجه هر دسته‌بندی، اجرای سررسید اقساط و رصد درصد تحقق اهداف پس‌انداز.',
    badge: 'کنترل خودکار',
    highlight: '۶۸٪ مصرف بودجه',
    highlightLabel: 'پایش لحظه‌ای سقف مخارج'
  },
  {
    id: 'reports',
    title: 'گزارش‌های تحلیلی و خروجی CSV',
    icon: 'lucide:chart-no-axes-combined',
    subtitle: 'نمودارهای میله‌ای و دایره‌ای، فیلتر تاریخ شمسی و دریافت خروجی اکسل با فرمت استاندارد.',
    badge: 'CSV / JSON',
    highlight: 'تحلیل ۶ ماهه',
    highlightLabel: 'تراز درآمد در برابر هزینه'
  },
  {
    id: 'calendar',
    title: 'تقویم شمسی و مدیریت تعهدات',
    icon: 'lucide:calendar-days',
    subtitle: 'ثبت رویدادها، چک‌ها، بدهی‌ها و طلب‌ها روی تقویم کامل شمسی بدون فراموشی سررسید.',
    badge: '۱۰۰٪ شمسی',
    highlight: 'تقویم ۱۴۰۵',
    highlightLabel: 'همگام با سررسید اقساط و چک'
  }
]

const activeServiceIndex = ref(0)
const activeService = computed(() => services[activeServiceIndex.value] ?? services[0]!)

const whyItems = [
  {
    icon: 'lucide:shield-check',
    title: 'حساب و دیتابیس اختصاصی برای هر کاربر',
    desc: 'هر کاربر با ثبت‌نام فضای مستقل خود را دارد و تمام داده‌ها به‌صورت امن نگهداری می‌شوند.',
    offset: 'lg:mr-10'
  },
  {
    icon: 'lucide:trending-up',
    title: 'قیمت‌گذاری یکپارچه از مرجع TGJU',
    desc: 'نرخ طلا، سکه، ارز و رمزارزها به‌صورت خودکار و هماهنگ در کل سامانه محاسبه می‌شوند.',
    offset: 'lg:mr-0'
  },
  {
    icon: 'lucide:tag',
    title: 'دسته‌بندی‌های کاملاً قابل ویرایش و حذف',
    desc: 'دسته‌های هزینه و درآمد خودتان را با آیکون و رنگ دلخواه بسازید یا موارد اضافی را حذف کنید.',
    offset: 'lg:mr-8'
  },
  {
    icon: 'lucide:check-circle-2',
    title: 'شفافیت کامل ریالی و تومانی در موبایل و دسکتاپ',
    desc: 'طراحی واکنش‌گرا با پشتیبانی از تقویم شمسی، حالت روشن/تاریک و منوی سریع موبایل.',
    offset: 'lg:mr-2'
  }
]

const testimonials = [
  {
    quote: 'قبلاً هزینه‌ها و اقساط را در چند جای پراکنده یادداشت می‌کردم. الان حساب بانکی، کیف پول نقدی، طلا و بودجه ماهانه‌ام یکجا و با جزئیات دقیق جلوی چشمم است.',
    author: 'امیرحسین مرادی',
    role: 'کاربر سامانه خرج‌یار',
    avatar: 'preset:cat',
    statTitle: 'کاهش هزینه‌های غیرضروری',
    statValue: '۳۲٪ صرفه‌جویی ماهانه',
    statSub: 'با بودجه‌بندی و دسته‌بندی دقیق مخارج'
  },
  {
    quote: 'امکان افزودن و حذف دسته‌بندی‌های هزینه و مقایسه لحظه‌ای با سقف بودجه باعث شد کنترل کامل‌تری روی مخارج روزمره خانواده داشته باشم.',
    author: 'سارا کاظمی',
    role: 'طراح محصول و کاربر خرج‌یار',
    avatar: 'preset:flower',
    statTitle: 'پایش بودجه و اقساط',
    statValue: '۰ فراموشی سررسید',
    statSub: 'ثبت یکپارچه در تقویم شمسی و تراکنش‌های دوره‌ای'
  },
  {
    quote: 'یکپارچه بودن نرخ ارز، سکه و رمزارز با TGJU و نمایش هم‌زمان ریال و تومان، مدیریت سبد دارایی شخصی را بی‌نهایت ساده و دقیق کرده است.',
    author: 'مهدی رضایی',
    role: 'توسعه‌دهنده نرم‌افزار',
    avatar: 'preset:guitar',
    statTitle: 'رصد خالص دارایی کل',
    statValue: 'لحظه‌ای و خودکار',
    statSub: 'تجمیع بانک، نقدی، طلا، ارز، رمزارز و بدهی'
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
  <div class="min-h-[calc(100dvh-2.25rem)] bg-white dark:bg-[#08111f] text-slate-900 dark:text-slate-100 flex flex-col">
    <!-- 1. FULL-WIDTH ROYAL BLUE HERO -->
    <section
      id="hero"
      aria-labelledby="hero-heading"
      class="relative w-full overflow-hidden bg-gradient-to-b from-[#0b5cf2] via-[#0a52dc] to-[#0843b8] text-white"
    >
      <!-- Subtle Blueprint Grid Texture -->
      <div
        class="pointer-events-none absolute inset-0 opacity-[0.09]"
        style="background-image: radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0); background-size: 28px 28px;"
      />
      <div class="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
      <div class="pointer-events-none absolute -bottom-24 -right-24 h-80 w-80 rounded-full bg-sky-300/15 blur-3xl" />

      <!-- Top Header Bar Inside Hero -->
      <header class="relative z-20 mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-5">
        <div class="flex items-center justify-between">
          <NuxtLink to="/" class="flex items-center gap-2.5" aria-label="صفحه اصلی خرج‌یار">
            <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
              <BrandLogo size="sm" />
            </div>
            <span class="text-base font-black tracking-tight text-white">خرج‌یار</span>
          </NuxtLink>

          <!-- Desktop Dark Pill Navigation -->
          <nav aria-label="منوی اصلی صفحه" class="hidden md:flex items-center gap-1 rounded-full bg-[#07152b]/85 border border-white/15 p-1 shadow-md backdrop-blur-md text-xs font-bold">
            <a href="#hero" class="rounded-full bg-white px-4 py-1.5 text-[#0843b8] font-extrabold shadow-xs">خانه</a>
            <a href="#about" class="rounded-full px-3.5 py-1.5 text-slate-200 hover:text-white transition">درباره ما</a>
            <a href="#services" class="rounded-full px-3.5 py-1.5 text-slate-200 hover:text-white transition">امکانات</a>
            <a href="#why-us" class="rounded-full px-3.5 py-1.5 text-slate-200 hover:text-white transition">مزایا</a>
            <a href="#testimonials" class="rounded-full px-3.5 py-1.5 text-slate-200 hover:text-white transition">نظرات</a>
          </nav>

          <!-- Mobile Navigation Toggle -->
          <button
            type="button"
            class="md:hidden flex h-9 w-9 items-center justify-center rounded-xl border border-white/25 bg-[#07152b]/70 text-white"
            aria-label="منوی بخش‌های صفحه"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <Icon :name="mobileMenuOpen ? 'lucide:x' : 'lucide:align-left'" class="h-4 w-4" />
          </button>
        </div>

        <!-- Mobile Anchor Drawer -->
        <nav
          v-if="mobileMenuOpen"
          aria-label="منوی موبایل صفحه اصلی"
          class="md:hidden mt-3 flex flex-wrap gap-1.5 rounded-2xl border border-white/20 bg-[#07152b]/90 p-2.5 backdrop-blur-md text-xs font-bold"
        >
          <a href="#hero" class="rounded-xl bg-white px-3 py-1.5 text-[#0843b8] font-extrabold" @click="mobileMenuOpen = false">خانه</a>
          <a href="#about" class="rounded-xl px-3 py-1.5 text-slate-100 hover:bg-white/10" @click="mobileMenuOpen = false">درباره ما</a>
          <a href="#services" class="rounded-xl px-3 py-1.5 text-slate-100 hover:bg-white/10" @click="mobileMenuOpen = false">امکانات</a>
          <a href="#why-us" class="rounded-xl px-3 py-1.5 text-slate-100 hover:bg-white/10" @click="mobileMenuOpen = false">مزایا</a>
          <a href="#testimonials" class="rounded-xl px-3 py-1.5 text-slate-100 hover:bg-white/10" @click="mobileMenuOpen = false">نظرات</a>
        </nav>
      </header>

      <!-- Hero Grid Content -->
      <div class="relative z-10 mx-auto max-w-6xl px-4 pt-3 pb-10 sm:px-6 lg:pb-12">
        <div class="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-7">
          <!-- Start Column: Headline + Single CTA + Stat Card -->
          <div class="lg:col-span-4 flex flex-col justify-between gap-6">
            <div class="space-y-4">
              <h1 id="hero-heading" class="text-3xl font-black leading-[1.28] tracking-tight text-white sm:text-4xl">
                دخل‌وخرج شفاف.
                <br />
                آرامش مالی واقعی.
              </h1>
              <p class="text-xs leading-6 text-blue-100/95 sm:text-sm">
                ثبت دقیق تراکنش‌ها، کنترل بودجه ماهانه و رصد ارزش سبد دارایی در یک سامانه یکپارچه و فارسی.
              </p>

              <!-- THE SINGLE PRIMARY ENTRY BUTTON -->
              <div class="pt-1">
                <NuxtLink
                  :to="entryHref"
                  class="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-black text-[#0843b8] shadow-xl hover:bg-blue-50 active:scale-[0.98] transition"
                >
                  <Icon name="lucide:layout-dashboard" class="h-4 w-4" />
                  <span>{{ entryLabel }}</span>
                </NuxtLink>
              </div>
            </div>

            <!-- White Floating Stat Card (Balanced Width) -->
            <div class="w-full rounded-2xl bg-white px-5 py-4 text-slate-900 shadow-xl flex items-center justify-between gap-4">
              <div>
                <p class="text-2xl font-black tracking-tight text-[#08172e]">۱۰۰٪</p>
                <p class="mt-0.5 text-[11px] font-bold text-slate-500">حساب اختصاصی و امن هر کاربر</p>
              </div>
              <div class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#08172e] px-3 py-1.5 text-[10px] font-bold text-white">
                <Icon name="lucide:shield-check" class="h-3.5 w-3.5 text-emerald-400" />
                <span>تقویم شمسی</span>
              </div>
            </div>
          </div>

          <!-- Center Column: Elevated Floating App Command Center Visual (No Clipped Bottom) -->
          <div class="lg:col-span-5 flex justify-center">
            <div class="w-full rounded-3xl border border-white/25 bg-[#0a1b38]/92 p-4 sm:p-5 shadow-2xl backdrop-blur-md">
              <div class="flex items-center justify-between border-b border-white/10 pb-3 mb-3.5">
                <div class="flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-rose-400/85" />
                  <span class="h-2.5 w-2.5 rounded-full bg-amber-300/85" />
                  <span class="h-2.5 w-2.5 rounded-full bg-emerald-400/85" />
                </div>
                <span class="text-[11px] font-extrabold text-blue-100">داشبورد مالی خرج‌یار</span>
                <span class="rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-blue-200">{{ persianYear }}</span>
              </div>

              <!-- Net Worth Summary Inside Device Mockup -->
              <div class="rounded-2xl bg-gradient-to-br from-white to-[#edf4ff] p-4 text-slate-900 shadow-lg space-y-3">
                <div class="flex items-center justify-between">
                  <div>
                    <p class="text-[11px] font-bold text-slate-500">خالص ارزش دارایی کل</p>
                    <p class="mt-0.5 text-xl font-black text-[#083899]">۱۸۴,۵۰۰,۰۰۰ تومان</p>
                  </div>
                  <span class="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-black text-emerald-700">
                    <Icon name="lucide:trending-up" class="h-3 w-3" />
                    <span>+۱۴.۲٪</span>
                  </span>
                </div>

                <!-- Mini Bar Chart -->
                <div class="grid grid-cols-6 items-end gap-2 h-20 pt-2">
                  <div class="flex flex-col items-center gap-1">
                    <div class="w-full rounded-t-md bg-blue-200 h-7" />
                    <span class="text-[9px] font-bold text-slate-400">مهر</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div class="w-full rounded-t-md bg-blue-300 h-10" />
                    <span class="text-[9px] font-bold text-slate-400">آبان</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div class="w-full rounded-t-md bg-blue-400 h-8" />
                    <span class="text-[9px] font-bold text-slate-400">آذر</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div class="w-full rounded-t-md bg-[#0b5cf2] h-14" />
                    <span class="text-[9px] font-bold text-slate-400">دی</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div class="w-full rounded-t-md bg-blue-400 h-11" />
                    <span class="text-[9px] font-bold text-slate-400">بهمن</span>
                  </div>
                  <div class="flex flex-col items-center gap-1">
                    <div class="w-full rounded-t-md bg-emerald-500 h-16" />
                    <span class="text-[9px] font-bold text-slate-700">اسفند</span>
                  </div>
                </div>
              </div>

              <!-- Two Mini Summary Rows Inside Mockup -->
              <div class="mt-3 grid grid-cols-2 gap-2.5 text-[11px]">
                <div class="rounded-xl border border-white/10 bg-white/10 p-3">
                  <div class="flex items-center justify-between text-blue-200">
                    <span>حساب‌ها و نقدی</span>
                    <Icon name="lucide:landmark" class="h-3.5 w-3.5" />
                  </div>
                  <p class="mt-1 font-black text-white">۹۹,۶۰۰,۰۰۰ ت</p>
                </div>
                <div class="rounded-xl border border-white/10 bg-white/10 p-3">
                  <div class="flex items-center justify-between text-amber-200">
                    <span>طلا، ارز و کریپتو</span>
                    <Icon name="lucide:coins" class="h-3.5 w-3.5" />
                  </div>
                  <p class="mt-1 font-black text-white">۸۴,۹۰۰,۰۰۰ ت</p>
                </div>
              </div>
            </div>
          </div>

          <!-- End Column: '12+' Metric + Framed TGJU Card -->
          <div class="lg:col-span-3 flex flex-col justify-between gap-5">
            <div class="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm space-y-1">
              <div class="flex items-center justify-between">
                <p class="text-3xl font-black text-white">۱۲+</p>
                <Icon name="lucide:sparkles" class="h-5 w-5 text-blue-200" />
              </div>
              <p class="text-xs font-extrabold text-white">ابزار مدیریت مالی و دارایی</p>
              <p class="text-[11px] leading-5 text-blue-100/85">
                از ثبت مخارج و دسته‌بندی پویا تا رصد قیمت لحظه‌ای بازار
              </p>
            </div>

            <!-- Dark Framed Mini Card -->
            <div class="rounded-2xl border-2 border-white/30 bg-[#07162e]/85 p-4 shadow-xl backdrop-blur-sm space-y-2.5">
              <div class="flex items-center justify-between text-[11px]">
                <span class="font-extrabold text-white">نرخ مرجع بازار</span>
                <span class="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">TGJU</span>
              </div>
              <div class="space-y-1.5 text-[11px]">
                <div class="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-2">
                  <span class="text-blue-100">سکه و طلای ۱۸ عیار</span>
                  <Icon name="lucide:coins" class="h-3.5 w-3.5 text-amber-300" />
                </div>
                <div class="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-2">
                  <span class="text-blue-100">بیت‌کوین، اتریوم و تتر</span>
                  <Icon name="tabler:currency-bitcoin" class="h-3.5 w-3.5 text-sky-300" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. ABOUT BAND WITH FLOWING CURVED BLUE WAVE -->
    <section id="about" class="relative overflow-hidden bg-white dark:bg-[#0b1526] py-16 sm:py-24">
      <!-- Continuous Flowing Royal Blue Wave Ribbon (Desktop/Tablet) -->
      <svg
        class="pointer-events-none hidden md:block absolute inset-x-0 top-1/2 -translate-y-1/3 w-full h-56 text-[#0b5cf2]"
        viewBox="0 0 1440 240"
        fill="none"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-40 48 C 210 18, 290 218, 630 205 C 970 192, 1130 42, 1480 86"
          stroke="currentColor"
          stroke-width="8"
          stroke-linecap="round"
        />
      </svg>

      <div class="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-10 sm:space-y-12">
        <!-- Editorial Statement -->
        <div class="max-w-xl lg:mr-32 space-y-3">
          <p class="text-[11px] font-extrabold tracking-wide text-[#0b5cf2] dark:text-blue-400">درباره خرج‌یار</p>
          <h2 class="text-xl font-extrabold leading-relaxed text-[#0e1f3a] dark:text-white sm:text-2xl">
            ثبت دقیق، دسته‌بندی منعطف و گزارش‌های شفاف. تمام امور مالی روزمره و دارایی‌های سرمایه‌ای شما با نظم کامل و بدون پیچیدگی مدیریت می‌شوند.
          </h2>
        </div>

        <!-- Asymmetric Floating UI Cards Riding the Wave -->
        <div class="grid grid-cols-1 gap-6 md:grid-cols-12 items-start pt-1">
          <div class="md:col-span-5 md:col-start-2 md:mt-10">
            <div class="rounded-2xl border-2 md:border-4 border-slate-100 md:border-white dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xl space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950 text-[#0b5cf2] dark:text-blue-400">
                    <Icon name="lucide:receipt" class="h-4 w-4" />
                  </span>
                  <div class="min-w-0">
                    <p class="truncate text-xs font-black text-slate-900 dark:text-white">کنترل سقف بودجه ماهانه</p>
                    <p class="truncate text-[10px] text-slate-500">خوراک، مسکن، حمل‌ونقل و دسته‌های دلخواه</p>
                  </div>
                </div>
                <span class="shrink-0 text-xs font-black text-[#0b5cf2]">۶۸٪</span>
              </div>
              <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div class="h-full w-[68%] rounded-full bg-gradient-to-r from-[#0b5cf2] to-[#3d82ff]" />
              </div>
            </div>
          </div>

          <div class="md:col-span-5 md:col-start-8 md:-mt-4">
            <div class="rounded-2xl border-2 md:border-4 border-slate-100 md:border-white dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xl space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                    <Icon name="lucide:coins" class="h-4 w-4" />
                  </span>
                  <div class="min-w-0">
                    <p class="truncate text-xs font-black text-slate-900 dark:text-white">ارزش‌گذاری یکپارچه دارایی</p>
                    <p class="truncate text-[10px] text-slate-500">طلا، سکه، دلار و رمزارز با نرخ مرجع TGJU</p>
                  </div>
                </div>
                <span class="shrink-0 rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400">
                  به‌روز
                </span>
              </div>
              <div class="grid grid-cols-3 gap-2 pt-1 text-center text-[10px] font-bold">
                <div class="rounded-lg bg-slate-50 dark:bg-slate-800 py-1.5 text-slate-700 dark:text-slate-300">طلای ۱۸ عیار</div>
                <div class="rounded-lg bg-slate-50 dark:bg-slate-800 py-1.5 text-slate-700 dark:text-slate-300">سکه امامی</div>
                <div class="rounded-lg bg-slate-50 dark:bg-slate-800 py-1.5 text-slate-700 dark:text-slate-300">رمزارزها</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. INTERACTIVE SERVICES / CAPABILITIES SPLIT -->
    <section id="services" class="bg-[#f6f9fe] dark:bg-[#08111f] py-16 sm:py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <!-- Consistent Section Header (Eyebrow Directly Above H2) -->
        <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div class="space-y-1.5">
            <p class="text-[11px] font-extrabold tracking-wide text-[#0b5cf2] dark:text-blue-400">امکانات سامانه</p>
            <h2 class="text-2xl font-black text-[#0e1f3a] dark:text-white sm:text-3xl">
              مخارج را مدیریت کنید.
              <span class="text-[#0b5cf2] dark:text-blue-400">سرمایه را رشد دهید.</span>
            </h2>
          </div>
          <p class="text-xs text-slate-500 dark:text-slate-400">برای مشاهده جزئیات هر بخش، روی عنوان آن کلیک کنید</p>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <!-- Royal Blue Hairline-Divided List (Strict Right-Aligned Inner Flex Span) -->
          <div class="lg:col-span-5 rounded-2xl bg-[#0b5cf2] p-4 sm:p-5 text-white shadow-lg flex flex-col justify-center">
            <div class="divide-y divide-white/20">
              <button
                v-for="(svc, idx) in services"
                :key="svc.id"
                type="button"
                class="block w-full py-3.5 px-2 text-right transition"
                :class="activeServiceIndex === idx ? 'opacity-100 font-black' : 'opacity-80 hover:opacity-100 font-semibold'"
                @click="activeServiceIndex = idx"
              >
                <span class="flex w-full items-center justify-between gap-3">
                  <span class="flex items-center gap-2.5 text-xs sm:text-sm">
                    <Icon :name="svc.icon" class="h-4 w-4 shrink-0 text-blue-100" />
                    <span>{{ svc.title }}</span>
                  </span>
                  <span
                    class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition"
                    :class="activeServiceIndex === idx ? 'border-white/70 bg-white/20 opacity-100' : 'border-transparent opacity-0'"
                  >
                    <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
                  </span>
                </span>
              </button>
            </div>
          </div>

          <!-- Visual Showcase Card with Tab-Specific Visual Widgets -->
          <div class="lg:col-span-7">
            <div class="relative flex h-full min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e2650] via-[#133673] to-[#091834] p-6 sm:p-8 text-white shadow-xl">
              <!-- Dynamic Visual Widget Per Active Service -->
              <div class="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-sm space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span class="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold text-blue-100">
                      <Icon :name="activeService.icon" class="h-3 w-3" />
                      <span>{{ activeService.badge }}</span>
                    </span>
                    <p class="text-[11px] text-blue-200 mt-2">{{ activeService.highlightLabel }}</p>
                    <p class="text-xl font-black text-white">{{ activeService.highlight }}</p>
                  </div>

                  <!-- Tab 1: Accounts Bars -->
                  <div v-if="activeService.id === 'accounts'" class="flex items-end gap-2 h-16">
                    <div class="w-4 rounded-t bg-blue-300/70 h-8" />
                    <div class="w-4 rounded-t bg-blue-200/80 h-12" />
                    <div class="w-4 rounded-t bg-sky-300 h-10" />
                    <div class="w-4 rounded-t bg-emerald-400 h-16" />
                  </div>

                  <!-- Tab 2: Custom Categories Chips -->
                  <div v-else-if="activeService.id === 'cash'" class="flex flex-wrap gap-1.5 max-w-[220px] justify-end">
                    <span class="rounded-lg bg-orange-500/30 border border-orange-300/30 px-2 py-1 text-[10px] font-bold">خوراک</span>
                    <span class="rounded-lg bg-sky-500/30 border border-sky-300/30 px-2 py-1 text-[10px] font-bold">حمل‌ونقل</span>
                    <span class="rounded-lg bg-emerald-500/30 border border-emerald-300/30 px-2 py-1 text-[10px] font-bold">کافه و تفریح</span>
                    <span class="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2 py-1 text-[10px] font-bold">
                      <Icon name="lucide:plus" class="h-3 w-3" />
                      <span>افزودن / حذف</span>
                    </span>
                  </div>

                  <!-- Tab 3: Live TGJU Assets -->
                  <div v-else-if="activeService.id === 'assets'" class="space-y-1.5 min-w-[180px] text-[11px]">
                    <div class="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                      <span>سکه امامی</span>
                      <span class="font-black text-amber-300">+۱.۸٪</span>
                    </div>
                    <div class="flex items-center justify-between rounded-lg bg-white/10 px-2.5 py-1.5">
                      <span>طلای ۱۸ عیار و تتر</span>
                      <span class="font-black text-emerald-300">TGJU</span>
                    </div>
                  </div>

                  <!-- Tab 4: Budget Meters -->
                  <div v-else-if="activeService.id === 'planning'" class="space-y-2 min-w-[180px] text-[10px]">
                    <div>
                      <div class="flex justify-between mb-1"><span>بودجه خوراک</span><span>۶۸٪</span></div>
                      <div class="h-1.5 rounded-full bg-white/15"><div class="h-full w-[68%] rounded-full bg-sky-300" /></div>
                    </div>
                    <div>
                      <div class="flex justify-between mb-1"><span>هدف پس‌انداز</span><span>۸۲٪</span></div>
                      <div class="h-1.5 rounded-full bg-white/15"><div class="h-full w-[82%] rounded-full bg-emerald-400" /></div>
                    </div>
                  </div>

                  <!-- Tab 5: Reports Income vs Expense Dual Bars -->
                  <div v-else-if="activeService.id === 'reports'" class="flex items-end gap-2.5 h-16">
                    <div class="flex items-end gap-1">
                      <div class="w-2.5 rounded-t bg-emerald-400 h-12" />
                      <div class="w-2.5 rounded-t bg-rose-400 h-7" />
                    </div>
                    <div class="flex items-end gap-1">
                      <div class="w-2.5 rounded-t bg-emerald-400 h-14" />
                      <div class="w-2.5 rounded-t bg-rose-400 h-8" />
                    </div>
                    <div class="flex items-end gap-1">
                      <div class="w-2.5 rounded-t bg-emerald-400 h-16" />
                      <div class="w-2.5 rounded-t bg-rose-400 h-9" />
                    </div>
                  </div>

                  <!-- Tab 6: Jalali Calendar Mini Grid -->
                  <div v-else class="grid grid-cols-7 gap-1 rounded-xl bg-white/10 p-2 text-[9px] text-center font-bold">
                    <span class="text-blue-200">ش</span><span class="text-blue-200">ی</span><span class="text-blue-200">د</span><span class="text-blue-200">س</span><span class="text-blue-200">چ</span><span class="text-blue-200">پ</span><span class="text-rose-300">ج</span>
                    <span class="p-1">۱</span><span class="p-1">۲</span><span class="p-1 rounded bg-amber-400/40">۳</span><span class="p-1">۴</span><span class="p-1">۵</span><span class="p-1 rounded bg-emerald-400/40">۶</span><span class="p-1 text-rose-300">۷</span>
                    <span class="p-1">۸</span><span class="p-1">۹</span><span class="p-1">۱۰</span><span class="p-1">۱۱</span><span class="p-1 rounded bg-white text-[#0b5cf2]">۱۲</span><span class="p-1">۱۳</span><span class="p-1 text-rose-300">۱۴</span>
                  </div>
                </div>
              </div>

              <!-- Bottom Description Row -->
              <div class="flex items-end justify-between gap-4 pt-6">
                <div class="space-y-1.5 max-w-lg">
                  <h3 class="text-lg font-black text-white sm:text-xl">{{ activeService.title }}</h3>
                  <p class="text-xs leading-6 text-blue-100/85 sm:text-sm">{{ activeService.subtitle }}</p>
                </div>
                <div class="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/30 bg-white/10">
                  <Icon :name="activeService.icon" class="h-5 w-5 text-blue-100" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. WHY CHOOSE US (Staggered Cards + Balanced Left Visual Card) -->
    <section id="why-us" class="bg-white dark:bg-[#0b1526] py-16 sm:py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
          <!-- Start Column: Title + Balanced Visual Summary Card -->
          <div class="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p class="text-[11px] font-extrabold text-[#0b5cf2] dark:text-blue-400">چرا خرج‌یار؟</p>
              <h2 class="mt-1.5 text-2xl font-black leading-snug text-[#0e1f3a] dark:text-white sm:text-3xl">
                حسابداری دقیق.
                <br />
                <span class="text-[#0b5cf2] dark:text-blue-400">بدون دغدغه و سردرگمی.</span>
              </h2>
            </div>

            <!-- Visual Widget Card (Matches Height of 4-Card Stack) -->
            <div class="flex-1 flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-gradient-to-br from-[#f5f8fe] to-white dark:from-slate-900 dark:to-slate-950 p-5 shadow-md space-y-4">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0b5cf2] text-white">
                    <Icon name="lucide:hand-coins" class="h-4 w-4" />
                  </div>
                  <span class="text-xs font-black text-[#0e1f3a] dark:text-white">تشخیص هزینه‌های غیرضروری</span>
                </div>
                <span class="rounded-full bg-amber-100 dark:bg-amber-950/60 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-700 dark:text-amber-400">هوشمند</span>
              </div>

              <p class="text-xs leading-6 text-slate-600 dark:text-slate-300">
                با برچسب‌گذاری مخارج قابل پس‌انداز، در گزارش‌های ماهانه به‌وضوح می‌بینید چه میزان از هزینه‌ها قابل کاهش و سرمایه‌گذاری بوده است.
              </p>

              <div class="grid grid-cols-2 gap-2.5 text-xs">
                <div class="rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-3">
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">هزینه ضروری</p>
                  <p class="mt-1 font-black text-emerald-600 dark:text-emerald-400">۸۲٪</p>
                </div>
                <div class="rounded-xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-3">
                  <p class="text-[10px] text-slate-500 dark:text-slate-400">قابل پس‌انداز</p>
                  <p class="mt-1 font-black text-amber-600 dark:text-amber-400">۱۸٪</p>
                </div>
              </div>
            </div>
          </div>

          <!-- End Column: 4 Staggered White Cards -->
          <div class="lg:col-span-7 flex flex-col justify-between gap-4">
            <div
              v-for="item in whyItems"
              :key="item.title"
              :class="item.offset"
              class="flex items-center gap-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-[0_8px_28px_rgba(15,23,42,0.05)] transition hover:border-blue-200 dark:hover:border-blue-800"
            >
              <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0b5cf2] text-white shadow-sm">
                <Icon :name="item.icon" class="h-5 w-5" />
              </div>
              <div>
                <h3 class="text-xs font-extrabold text-[#0e1f3a] dark:text-white sm:text-sm">{{ item.title }}</h3>
                <p class="mt-0.5 text-xs leading-5 text-slate-500 dark:text-slate-400">{{ item.desc }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 5. TESTIMONIALS & RESULTS ROW -->
    <section id="testimonials" class="bg-[#f6f9fe] dark:bg-[#08111f] py-16 sm:py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6 space-y-8">
        <div class="text-center space-y-1.5">
          <p class="text-[11px] font-extrabold text-[#0b5cf2] dark:text-blue-400">دیدگاه کاربران</p>
          <h2 class="text-2xl font-black text-[#0e1f3a] dark:text-white sm:text-3xl">
            تجربه کاربران <span class="text-[#0b5cf2] dark:text-blue-400">خرج‌یار</span>
          </h2>
        </div>

        <div class="grid grid-cols-1 gap-4 lg:grid-cols-12 items-stretch">
          <div class="lg:col-span-3 rounded-2xl bg-gradient-to-b from-[#0b5cf2] to-[#083ea6] p-5 text-white shadow-md flex flex-col justify-between">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <Icon name="lucide:sparkles" class="h-5 w-5 text-blue-100" />
            </div>
            <div class="pt-6 space-y-1">
              <p class="text-[11px] font-bold text-blue-200">{{ activeTestimonial.statTitle }}</p>
              <p class="text-xl font-black">{{ activeTestimonial.statValue }}</p>
              <p class="text-[11px] leading-5 text-blue-100/85">{{ activeTestimonial.statSub }}</p>
            </div>
          </div>

          <div class="lg:col-span-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-sm flex flex-col justify-between">
            <div class="flex items-center justify-between">
              <span class="text-xs font-extrabold text-[#0e1f3a] dark:text-white">امنیت و سرعت</span>
              <Icon name="lucide:shield-check" class="h-5 w-5 text-emerald-600" />
            </div>
            <div class="space-y-2 pt-4 text-xs">
              <div class="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2">
                <span class="text-slate-600 dark:text-slate-300">حسابداری چندکاربره</span>
                <Icon name="lucide:check" class="h-4 w-4 text-emerald-600" />
              </div>
              <div class="flex items-center justify-between rounded-xl bg-slate-50 dark:bg-slate-800 px-3 py-2">
                <span class="text-slate-600 dark:text-slate-300">گزارش اکسل و نمودار</span>
                <Icon name="lucide:check" class="h-4 w-4 text-emerald-600" />
              </div>
            </div>
          </div>

          <!-- Wide Quote Card -->
          <div class="lg:col-span-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm flex flex-col justify-between gap-6">
            <p class="text-sm leading-8 font-semibold text-slate-700 dark:text-slate-200">
              «{{ activeTestimonial.quote }}»
            </p>

            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <UserAvatar :avatar="activeTestimonial.avatar" :username="activeTestimonial.author" size="sm" />
                <div>
                  <p class="text-xs font-black text-[#0e1f3a] dark:text-white">{{ activeTestimonial.author }}</p>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400">{{ activeTestimonial.role }}</p>
                </div>
              </div>
              <Icon name="lucide:quote" class="h-8 w-8 text-[#0b5cf2]/20" />
            </div>
          </div>
        </div>

        <!-- Centered Prev / Next Slider Controls -->
        <div class="flex items-center justify-center gap-2.5">
          <button
            type="button"
            aria-label="نظر قبلی"
            class="flex h-8 w-8 items-center justify-center rounded-full border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 transition"
            @click="prevTestimonial"
          >
            <Icon name="lucide:arrow-right" class="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label="نظر بعدی"
            class="flex h-8 w-8 items-center justify-center rounded-full bg-[#0b5cf2] text-white hover:bg-[#0843b8] transition shadow-sm"
            @click="nextTestimonial"
          >
            <Icon name="lucide:arrow-left" class="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>

    <!-- 6. DEEP NAVY FOOTER -->
    <footer class="relative overflow-hidden bg-[#06152c] text-white pt-14 pb-6">
      <div class="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
        <!-- Top Tagline Strip -->
        <div class="flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-center">
          <div>
            <p class="text-lg font-black sm:text-2xl">حسابداری شفاف.</p>
            <p class="text-base font-bold text-blue-200 sm:text-xl">مدیریت هوشمند دارایی و بودجه.</p>
          </div>
          <a
            href="#hero"
            class="inline-flex w-fit items-center gap-1.5 rounded-lg bg-[#0b5cf2] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#196bff] transition"
          >
            <span>بازگشت به بالا</span>
          </a>
        </div>

        <!-- Middle Columns -->
        <div class="grid grid-cols-1 gap-8 sm:grid-cols-12 text-xs">
          <div class="sm:col-span-5 space-y-3">
            <div class="flex items-center gap-2">
              <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-white p-1">
                <BrandLogo size="sm" />
              </div>
              <span class="text-sm font-black">خرج‌یار</span>
            </div>
            <p class="max-w-xs leading-6 text-slate-400">
              سامانه مدیریت مالی شخصی برای ثبت مخارج، کنترل بودجه، رصد طلا، سکه، ارز و رمزارز با تقویم کامل شمسی.
            </p>
          </div>

          <div class="sm:col-span-2 space-y-2">
            <p class="font-extrabold text-white">بخش‌ها</p>
            <ul class="space-y-1.5 text-slate-400">
              <li><a href="#hero" class="hover:text-white transition">خانه</a></li>
              <li><a href="#about" class="hover:text-white transition">درباره ما</a></li>
              <li><a href="#services" class="hover:text-white transition">امکانات</a></li>
              <li><a href="#why-us" class="hover:text-white transition">مزایا</a></li>
            </ul>
          </div>

          <div class="sm:col-span-2 space-y-2">
            <p class="font-extrabold text-white">قابلیت‌ها</p>
            <ul class="space-y-1.5 text-slate-400">
              <li><span>حساب و کیف پول</span></li>
              <li><span>طلا، سکه و رمزارز</span></li>
              <li><span>بودجه و اقساط</span></li>
              <li><span>تقویم شمسی</span></li>
            </ul>
          </div>

          <div class="sm:col-span-3">
            <div class="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
              <p class="font-extrabold text-white">زیرساخت و امنیت</p>
              <p class="leading-5 text-slate-400">Nuxt · PostgreSQL · Prisma</p>
              <p class="text-[11px] text-blue-300 font-semibold">جداسازی کامل دیتای هر کاربر</p>
            </div>
          </div>
        </div>

        <!-- Bottom Watermark & Copyright -->
        <div class="relative pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
          <span class="font-black tracking-[0.22em] text-white/[0.06] text-3xl sm:text-5xl select-none leading-none">KHARJYAR</span>
          <span>© {{ persianYear }} خرج‌یار — سامانه مدیریت مالی شخصی</span>
        </div>
      </div>
    </footer>
  </div>
</template>
