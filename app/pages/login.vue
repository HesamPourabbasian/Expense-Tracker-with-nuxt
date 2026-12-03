<script setup lang="ts">
definePageMeta({ layout: false })

const { login, register, loading } = useAuth()
const toast = useToast()
const route = useRoute()

const mode = ref<'login' | 'register'>(route.query.mode === 'register' ? 'register' : 'login')

const form = reactive({
  username: '',
  password: '',
  confirmPassword: ''
})

const error = ref('')

function switchMode(nextMode: 'login' | 'register') {
  if (mode.value === nextMode) return
  mode.value = nextMode
  error.value = ''
  form.password = ''
  form.confirmPassword = ''
}

async function handleSubmit() {
  error.value = ''
  const username = form.username.trim()

  if (!username || !form.password) {
    error.value = 'نام کاربری و رمز عبور را وارد کنید'
    return
  }

  if (mode.value === 'register') {
    if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(username)) {
      error.value = 'نام کاربری باید ۳ تا ۳۲ کاراکتر و با حروف انگلیسی یا اعداد باشد'
      return
    }
    if (form.password.length < 8) {
      error.value = 'رمز عبور باید حداقل ۸ کاراکتر باشد'
      return
    }
    if (form.password !== form.confirmPassword) {
      error.value = 'رمز عبور و تکرار آن یکسان نیستند'
      return
    }

    try {
      await register(username, form.password)
      toast.success('ثبت‌نام با موفقیت انجام شد')
      navigateTo('/dashboard')
    } catch (e: any) {
      error.value = e.data?.statusMessage || 'خطا در ثبت‌نام'
    }
    return
  }

  try {
    await login(username, form.password)
    toast.success('ورود موفقیت‌آمیز بود')
    navigateTo('/dashboard')
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ورود'
  }
}
</script>

<template>
  <div class="relative flex min-h-[calc(100dvh-2.25rem)] items-center justify-center overflow-hidden bg-gradient-to-br from-[#4d85d6] via-[#5d96e3] to-[#3267b6] dark:from-[#0c182d] dark:via-[#122444] dark:to-[#081222] p-4 sm:p-6">
    <!-- Subtle diagonal portal background facets -->
    <div class="pointer-events-none absolute inset-0 overflow-hidden">
      <div class="absolute -right-24 -top-24 h-96 w-96 rotate-12 bg-white/10" />
      <div class="absolute -left-20 bottom-0 h-[28rem] w-[28rem] -rotate-12 bg-white/[0.07]" />
      <div class="absolute left-1/3 top-1/4 h-72 w-72 rotate-45 bg-[#1e4a8f]/20" />
    </div>

    <div class="absolute top-4 left-4 z-20">
      <ThemeToggle tone="dark" />
    </div>

    <div class="relative z-10 w-full max-w-4xl">
      <!-- Main Classic Split Portal Card -->
      <div class="overflow-hidden rounded-xl border border-white/40 dark:border-slate-700/80 bg-white dark:bg-[#121c2e] shadow-2xl">
        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Right Column (RTL): Login Form -->
          <div class="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white dark:bg-[#121c2e]">
            <div>
              <!-- Brand Header -->
              <div class="mb-5 flex items-center justify-between gap-3">
                <div>
                  <h1 class="text-xl font-extrabold text-[#14335c] dark:text-white">خرج‌یار</h1>
                  <p class="mt-0.5 text-[11px] font-bold text-[#64748b] dark:text-slate-400">سامانه مدیریت یکپارچه امور مالی</p>
                </div>
                <BrandLogo size="md" />
              </div>

              <!-- Classic Auth Mode Switcher -->
              <div class="mb-5 grid grid-cols-2 rounded-[5px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-900 p-1">
                <button
                  type="button"
                  @click="switchMode('login')"
                  class="rounded-[4px] py-2 text-xs transition"
                  :class="mode === 'login'
                    ? 'bg-[#06187c] font-bold text-white shadow-xs'
                    : 'font-semibold text-[#395577] dark:text-slate-400 hover:text-[#14335c] dark:hover:text-white'"
                >
                  ورود به سامانه
                </button>
                <button
                  type="button"
                  @click="switchMode('register')"
                  class="rounded-[4px] py-2 text-xs transition"
                  :class="mode === 'register'
                    ? 'bg-[#06187c] font-bold text-white shadow-xs'
                    : 'font-semibold text-[#395577] dark:text-slate-400 hover:text-[#14335c] dark:hover:text-white'"
                >
                  ثبت‌نام کاربر جدید
                </button>
              </div>

              <form @submit.prevent="handleSubmit" class="space-y-3.5">
                <div v-if="error" class="rounded-[4px] border border-rose-300 dark:border-rose-500/40 bg-rose-50 dark:bg-rose-500/15 px-3 py-2.5 text-xs font-bold text-rose-700 dark:text-rose-300">
                  {{ error }}
                </div>

                <div class="relative">
                  <Icon name="lucide:user" class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    v-model="form.username"
                    type="text"
                    autocomplete="username"
                    autofocus
                    dir="ltr"
                    class="w-full rounded-[6px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pr-9 pl-3 py-2.5 text-right text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition focus:border-[#0a238a] focus:ring-2 focus:ring-[#0a238a]/15"
                    placeholder="نام کاربری"
                  />
                </div>

                <div class="relative">
                  <Icon name="lucide:key-round" class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    v-model="form.password"
                    type="password"
                    :autocomplete="mode === 'register' ? 'new-password' : 'current-password'"
                    class="w-full rounded-[6px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pr-9 pl-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition focus:border-[#0a238a] focus:ring-2 focus:ring-[#0a238a]/15"
                    placeholder="رمز عبور"
                  />
                </div>

                <div v-if="mode === 'register'" class="relative">
                  <Icon name="lucide:shield-check" class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    v-model="form.confirmPassword"
                    type="password"
                    autocomplete="new-password"
                    class="w-full rounded-[6px] border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 pr-9 pl-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none transition focus:border-[#0a238a] focus:ring-2 focus:ring-[#0a238a]/15"
                    placeholder="تکرار رمز عبور"
                  />
                </div>

                <p v-if="mode === 'register'" class="text-[11px] font-medium text-[#516680] dark:text-slate-400">
                  نام کاربری انگلیسی (حداقل ۳ کاراکتر) و رمز عبور حداقل ۸ کاراکتر باشد.
                </p>

                <button
                  type="submit"
                  :disabled="loading"
                  class="mt-2 flex h-11 w-full items-center justify-center rounded-[6px] bg-[#06187c] hover:bg-[#0b239e] active:bg-[#051261] text-sm font-bold text-white shadow-sm transition disabled:opacity-50"
                >
                  <span v-if="loading" class="flex items-center gap-2">
                    <Icon name="lucide:loader-2" class="h-4 w-4 animate-spin" />
                    {{ mode === 'register' ? 'در حال ثبت‌نام...' : 'در حال ورود...' }}
                  </span>
                  <span v-else>{{ mode === 'register' ? 'ایجاد حساب و ورود به سامانه' : 'ورود به سامانه' }}</span>
                </button>
              </form>
            </div>

            <p class="mt-6 text-center text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {{ mode === 'register' ? 'حساب شما بلافاصله ایجاد شده و داده‌ها کاملاً مجزا نگهداری می‌شوند' : 'دسترسی اختصاصی با حساب کاربری ثبت‌شده' }}
            </p>
          </div>

          <!-- Left Column (RTL): Classic Portal Announcements & Info -->
          <div class="lg:col-span-7 border-t lg:border-t-0 lg:border-r border-slate-200/80 dark:border-slate-800 bg-[#fcfdff] dark:bg-[#0f1828] p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <!-- Signature Classic Slanted Navy Ribbon -->
              <div class="mb-5 flex items-center justify-between overflow-hidden rounded-[3px] bg-[#06187c] text-white">
                <div class="flex items-center gap-2 px-3.5 py-2">
                  <span class="h-1.5 w-1.5 rounded-full bg-white" />
                  <span class="text-xs font-bold">اخبار و اطلاعیه‌ها</span>
                </div>
                <div class="flex h-8 items-center gap-1.5 pl-3">
                  <span class="h-10 w-1.5 -skew-x-[24deg] bg-white" />
                  <span class="h-10 w-1.5 -skew-x-[24deg] bg-white" />
                  <span class="h-10 w-1.5 -skew-x-[24deg] bg-white" />
                </div>
              </div>

              <h2 class="mb-4 text-center text-base font-extrabold text-[#14335c] dark:text-slate-100">
                سامانه شخصی مدیریت مالی
              </h2>

              <div class="space-y-3 text-xs leading-6 text-slate-700 dark:text-slate-300">
                <p class="font-bold text-slate-800 dark:text-slate-200">
                  کاربر گرامی، جهت مدیریت دقیق دارایی‌ها و گردش مالی شخصی خود می‌توانید از بخش‌های زیر در سامانه استفاده نمایید:
                </p>
                <p>
                  <span class="font-extrabold text-[#06187c] dark:text-primary-400">۱- حساب‌های بانکی و موجودی:</span>
                  ثبت آنی درآمد، هزینه، انتقال وجه بین حساب‌ها و تنظیم مستقیم موجودی کل هر حساب به ریال ایران.
                </p>
                <p>
                  <span class="font-extrabold text-[#06187c] dark:text-primary-400">۲- کیف پول نقدی و تعهدات:</span>
                  کنترل وجوه نقدی دستی، پیگیری بدهی‌ها و طلب‌ها و تسویه خودکار با اتصال به حساب بانکی یا نقدی.
                </p>
                <p>
                  <span class="font-extrabold text-[#06187c] dark:text-primary-400">۳- پورتفوی رمزارز و نرخ لحظه‌ای:</span>
                  مشاهده قیمت زنده ارز، طلا و رمزارزها به ریال ایران همراه با محاسبه سود و زیان سبد دارایی.
                </p>
              </div>
            </div>

            <div class="mt-5 border-t border-slate-200/80 dark:border-slate-800 pt-3 text-left">
              <span class="font-mono text-[11px] font-bold text-[#b91c1c] dark:text-rose-400" dir="ltr">
                KharjYar · Personal Finance Portal
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Classic Inset Bottom Strip -->
      <div class="mx-4 sm:mx-6 rounded-b-xl border-x border-b border-white/40 dark:border-slate-700/80 bg-[#f6f9fd] dark:bg-[#0d1626] px-4 py-2.5 shadow-lg">
        <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-[#516680] dark:text-slate-400">
          <span class="flex items-center gap-1.5">
            <Icon name="lucide:shield-check" class="h-3.5 w-3.5 text-[#06187c] dark:text-primary-400" />
            نشست امن رمزنگاری‌شده · واحد رسمی ریال ایران
          </span>
          <span class="flex items-center gap-1.5">
            <Icon name="lucide:calendar" class="h-3.5 w-3.5 text-[#06187c] dark:text-primary-400" />
            یکپارچه با تقویم هجری شمسی
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
