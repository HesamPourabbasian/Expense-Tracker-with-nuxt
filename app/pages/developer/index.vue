<script setup lang="ts">
const toast = useToast()

const contacts = [
  {
    id: 'github',
    label: 'گیت‌هاب (GitHub)',
    value: '@HesamPourabbasian',
    copyText: 'https://github.com/HesamPourabbasian',
    href: 'https://github.com/HesamPourabbasian',
    icon: 'tabler:brand-github',
    description: 'پروفایل گیت‌هاب و پروژه‌های متن‌باز'
  },
  {
    id: 'repo',
    label: 'مخزن سورس پروژه',
    value: 'Expense-Tracker-with-nuxt',
    copyText: 'https://github.com/HesamPourabbasian/Expense-Tracker-with-nuxt',
    href: 'https://github.com/HesamPourabbasian/Expense-Tracker-with-nuxt',
    icon: 'lucide:code',
    description: 'کد منبع سامانه مدیریت مالی خرج‌یار'
  },
  {
    id: 'telegram',
    label: 'تلگرام (Telegram)',
    value: '@hesam_grimes',
    copyText: '@hesam_grimes',
    href: 'https://t.me/hesam_grimes',
    icon: 'tabler:brand-telegram',
    description: 'ارتباط مستقیم و پیام در تلگرام'
  },
  {
    id: 'gmail',
    label: 'جیمیل (Gmail)',
    value: 'hesampourabbasian6@gmail.com',
    copyText: 'hesampourabbasian6@gmail.com',
    href: 'mailto:hesampourabbasian6@gmail.com',
    icon: 'tabler:brand-gmail',
    description: 'ارسال ایمیل برای همکاری و پشتیبانی'
  }
]

const techStack = [
  { name: 'Nuxt 4 & Nitro', detail: 'موتور SSR و APIهای سرور یکپارچه' },
  { name: 'Vue 3 & TypeScript', detail: 'رابط کاربری تایپ‌سیف و واکنش‌گرا' },
  { name: 'Tailwind CSS', detail: 'طراحی پورتال کلاسیک با پشتیبانی از حالت تیره' },
  { name: 'Prisma ORM 7 & PostgreSQL', detail: 'پایگاه‌داده رابطه‌ای با تراکنش‌های اتمیک' },
  { name: 'Argon2 & Signed Cookies', detail: 'احراز هویت امن و نشست رمزنگاری‌شده' },
  { name: 'TGJU Live API', detail: 'دریافت یکپارچه نرخ لحظه‌ای ارز، طلا، سکه و رمزارز' }
]

async function copyValue(text: string, label: string) {
  try {
    await navigator.clipboard.writeText(text)
    toast.success(`${label} کپی شد`)
  } catch {
    toast.error('امکان کپی در کلیپ‌بورد وجود ندارد')
  }
}
</script>

<template>
  <div class="page-shell">
    <!-- Classic Header Card -->
    <header class="classic-panel">
      <div class="classic-panel-header">
        <span>معرفی طراح و برنامه‌نویس سامانه</span>
        <span class="text-[11px] text-[#d7e6f9]">Developer Profile</span>
      </div>
      <div class="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-4">
          <div class="h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 overflow-hidden rounded-[4px] border-2 border-[#7aa2d4] bg-[#eef4fb] dark:bg-slate-800 shadow-sm">
            <img
              src="/developer-avatar.jpg"
              alt="حسام پورعباسیان"
              class="h-full w-full object-cover object-center"
            >
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-lg sm:text-xl font-extrabold text-[#14335c] dark:text-white">حسام پورعباسیان</h1>
              <span class="rounded-[2px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400">
                HesamPourabbasian
              </span>
            </div>
            <p class="mt-1 text-xs sm:text-sm font-medium text-[#516680] dark:text-slate-400">
              طراح و توسعه‌دهنده فرانت‌اند و فول‌استک · سازنده سامانه مدیریت مالی شخصی خرج‌یار
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <a
            href="https://github.com/HesamPourabbasian"
            target="_blank"
            rel="noopener noreferrer"
            class="primary-button"
          >
            <Icon name="tabler:brand-github" class="h-4 w-4" />
            صفحه گیت‌هاب
          </a>
          <a
            href="https://t.me/hesam_grimes"
            target="_blank"
            rel="noopener noreferrer"
            class="secondary-button"
          >
            <Icon name="tabler:brand-telegram" class="h-4 w-4 text-sky-600 dark:text-sky-400" />
            پیام در تلگرام
          </a>
        </div>
      </div>
    </header>

    <!-- Contact Channels Panel -->
    <section class="classic-panel">
      <div class="classic-panel-header">
        <span>راه‌های ارتباطی و شبکه‌های اجتماعی</span>
        <span class="text-[11px] text-[#d7e6f9]">ارتباط مستقیم</span>
      </div>
      <div class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
        <div
          v-for="item in contacts"
          :key="item.id"
          class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40 transition-colors"
        >
          <div class="flex items-center gap-3 min-w-0">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400">
              <Icon :name="item.icon" class="h-5 w-5" />
            </div>
            <div class="min-w-0">
              <p class="text-xs font-bold text-[#14335c] dark:text-white">{{ item.label }}</p>
              <p class="text-[11px] text-[#516680] dark:text-slate-400">{{ item.description }}</p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 sm:justify-end">
            <span class="rounded-[3px] border border-[#d4e0ee] dark:border-slate-700 bg-[#f8fbff] dark:bg-slate-900 px-2.5 py-1 font-mono text-xs font-bold text-[#14335c] dark:text-slate-200" dir="ltr">
              {{ item.value }}
            </span>
            <button
              type="button"
              @click="copyValue(item.copyText, item.label)"
              class="icon-button h-8 w-8"
              title="کپی"
            >
              <Icon name="lucide:copy" class="h-3.5 w-3.5" />
            </button>
            <a
              :href="item.href"
              :target="item.id === 'gmail' ? undefined : '_blank'"
              :rel="item.id === 'gmail' ? undefined : 'noopener noreferrer'"
              class="secondary-button min-h-8 px-3 py-1 text-xs"
            >
              <Icon name="lucide:external-link" class="h-3.5 w-3.5" />
              باز کردن
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Tech Stack Panel -->
    <section class="classic-panel">
      <div class="classic-panel-header">
        <span>پشته فناوری و معماری سامانه خرج‌یار</span>
        <span class="text-[11px] text-[#d7e6f9]">Technical Stack</span>
      </div>
      <div class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-2 lg:grid-cols-3 sm:divide-y-0 sm:gap-px sm:bg-[#d4e0ee] dark:sm:bg-slate-800">
        <div
          v-for="tech in techStack"
          :key="tech.name"
          class="bg-white dark:bg-[#121c2e] p-4"
        >
          <p class="font-mono text-xs font-extrabold text-[#2c5d9b] dark:text-primary-400" dir="ltr">{{ tech.name }}</p>
          <p class="mt-1 text-xs font-medium text-[#516680] dark:text-slate-400">{{ tech.detail }}</p>
        </div>
      </div>
    </section>
  </div>
</template>
