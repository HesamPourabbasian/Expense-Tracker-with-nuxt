<script setup lang="ts">
interface ProfileSession {
  slot: number
  isCurrent: boolean
  createdAt: string
  expiresAt: string
}

interface ProfileResponse {
  id: number
  username: string
  createdAt: string
  updatedAt: string
  stats: {
    bankAccounts: number
    transactions: number
    cashTransactions: number
    debts: number
    cryptoTrades: number
    calendarEvents: number
  }
  sessions: ProfileSession[]
}

const { user, logout } = useAuth()
const { toJalali, formatNumber } = useFormat()
const toast = useToast()

const { data: profile, status, refresh } = await useFetch<ProfileResponse>('/api/profile')

const usernameForm = reactive({
  username: profile.value?.username || user.value?.username || ''
})
const savingUsername = ref(false)
const usernameError = ref('')

watch(
  () => profile.value?.username,
  (val) => {
    if (val && !usernameForm.username) {
      usernameForm.username = val
    }
  }
)

const passwordForm = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: ''
})
const savingPassword = ref(false)
const passwordError = ref('')

const revokingSessions = ref(false)

function formatDateTime(value: string) {
  const datePart = toJalali(value)
  const timePart = new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Tehran'
  }).format(new Date(value))
  return `${datePart} · ${timePart}`
}

async function handleUpdateUsername() {
  usernameError.value = ''
  const nextUsername = usernameForm.username.trim()
  if (!/^[a-zA-Z0-9_.-]{3,32}$/.test(nextUsername)) {
    usernameError.value = 'نام کاربری باید ۳ تا ۳۲ کاراکتر و شامل حروف انگلیسی، اعداد یا _ . - باشد'
    return
  }

  savingUsername.value = true
  try {
    const updated = await $fetch<{ id: number; username: string }>('/api/profile', {
      method: 'PATCH',
      body: { username: nextUsername }
    })
    user.value = updated
    usernameForm.username = updated.username
    await refresh()
    toast.success('نام کاربری با موفقیت تغییر یافت')
  } catch (err: any) {
    usernameError.value = err.data?.statusMessage || 'خطا در به‌روزرسانی نام کاربری'
  } finally {
    savingUsername.value = false
  }
}

async function handleChangePassword() {
  passwordError.value = ''
  if (!passwordForm.currentPassword) {
    passwordError.value = 'رمز عبور فعلی را وارد کنید'
    return
  }
  if (passwordForm.newPassword.length < 8) {
    passwordError.value = 'رمز عبور جدید باید حداقل ۸ کاراکتر باشد'
    return
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    passwordError.value = 'رمز عبور جدید و تکرار آن یکسان نیستند'
    return
  }

  savingPassword.value = true
  try {
    const res = await $fetch<{ success: boolean; revokedOtherSessions: number }>('/api/profile/password', {
      method: 'POST',
      body: {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }
    })
    passwordForm.currentPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    await refresh()
    toast.success(
      res.revokedOtherSessions > 0
        ? `رمز عبور تغییر یافت و ${formatNumber(res.revokedOtherSessions)} نشست دیگر بسته شد`
        : 'رمز عبور با موفقیت تغییر یافت'
    )
  } catch (err: any) {
    passwordError.value = err.data?.statusMessage || 'خطا در تغییر رمز عبور'
  } finally {
    savingPassword.value = false
  }
}

async function handleRevokeOtherSessions() {
  revokingSessions.value = true
  try {
    const res = await $fetch<{ success: boolean; revokedCount: number }>('/api/profile/sessions/revoke-others', {
      method: 'POST'
    })
    await refresh()
    toast.success(
      res.revokedCount > 0
        ? `${formatNumber(res.revokedCount)} نشست دیگر با موفقیت بسته شد`
        : 'نشست فعال دیگری وجود ندارد'
    )
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در بستن نشست‌ها')
  } finally {
    revokingSessions.value = false
  }
}

const statItems = computed(() => [
  { label: 'حساب‌های بانکی', value: profile.value?.stats.bankAccounts || 0, icon: 'lucide:landmark' },
  { label: 'تراکنش‌های بانکی', value: profile.value?.stats.transactions || 0, icon: 'lucide:arrow-up-down' },
  { label: 'تراکنش‌های نقدی', value: profile.value?.stats.cashTransactions || 0, icon: 'lucide:wallet' },
  { label: 'بدهی‌ها و مطالبات', value: profile.value?.stats.debts || 0, icon: 'lucide:hand-coins' },
  { label: 'معاملات رمزارز', value: profile.value?.stats.cryptoTrades || 0, icon: 'tabler:currency-bitcoin' },
  { label: 'رویدادهای تقویم', value: profile.value?.stats.calendarEvents || 0, icon: 'lucide:calendar-days' }
])

const otherSessionsCount = computed(() =>
  (profile.value?.sessions || []).filter(s => !s.isCurrent).length
)
</script>

<template>
  <div class="page-shell">
    <!-- Header Card -->
    <header class="classic-panel">
      <div class="classic-panel-header">
        <span>پروفایل و امنیت حساب کاربری</span>
        <span class="text-[11px] text-[#d7e6f9]">User Profile</span>
      </div>

      <div v-if="status === 'pending' && !profile" class="p-6">
        <div class="h-20 animate-pulse rounded-[4px] bg-slate-200 dark:bg-slate-800" />
      </div>

      <div v-else-if="profile" class="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-4">
          <div class="flex h-16 w-16 shrink-0 items-center justify-center rounded-[4px] border-2 border-[#7aa2d4] bg-gradient-to-b from-[#4f81be] to-[#2c5a97] text-2xl font-black text-[#ffd56b] shadow-sm">
            {{ profile.username.slice(0, 1).toUpperCase() }}
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-lg sm:text-xl font-extrabold text-[#14335c] dark:text-white" dir="ltr">
                {{ profile.username }}
              </h1>
              <span class="rounded-[2px] border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                حساب فعال
              </span>
            </div>
            <p class="mt-1 text-xs font-medium text-[#516680] dark:text-slate-400">
              عضویت در سامانه: <bdi class="font-bold text-slate-700 dark:text-slate-300">{{ toJalali(profile.createdAt) }}</bdi>
              <span class="mx-1.5 text-slate-300 dark:text-slate-700">|</span>
              نشست‌های فعال: <bdi class="font-bold text-[#2c5d9b] dark:text-primary-400">{{ formatNumber(profile.sessions.length) }}</bdi>
            </p>
          </div>
        </div>

        <button
          @click="logout"
          class="secondary-button border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-400 dark:hover:bg-rose-950/40"
        >
          <Icon name="lucide:log-out" class="h-4 w-4" />
          خروج از حساب
        </button>
      </div>
    </header>

    <!-- User Data Summary Strip -->
    <section v-if="profile" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
      <div
        v-for="item in statItems"
        :key="item.label"
        class="surface flex items-center gap-2.5 p-3"
      >
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400">
          <Icon :name="item.icon" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-[11px] font-bold text-[#516680] dark:text-slate-400">{{ item.label }}</p>
          <p class="money text-sm font-black text-[#14335c] dark:text-white">{{ formatNumber(item.value) }}</p>
        </div>
      </div>
    </section>

    <!-- Settings Forms Grid -->
    <section class="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <!-- Edit Username -->
      <div class="classic-panel">
        <div class="classic-panel-header">
          <span>ویرایش نام کاربری</span>
          <Icon name="lucide:user" class="h-3.5 w-3.5 text-[#d7e6f9]" />
        </div>
        <form @submit.prevent="handleUpdateUsername" class="space-y-3.5 p-4">
          <div v-if="usernameError" class="rounded-[3px] border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300">
            {{ usernameError }}
          </div>

          <div>
            <label class="mb-1.5 block text-xs font-bold text-[#14335c] dark:text-slate-300">نام کاربری</label>
            <input
              v-model="usernameForm.username"
              type="text"
              dir="ltr"
              autocomplete="username"
              class="form-control text-right font-bold"
              placeholder="username"
            />
            <p class="mt-1 text-[11px] text-[#516680] dark:text-slate-400">
              ۳ تا ۳۲ کاراکتر، شامل حروف انگلیسی، اعداد و `_ . -`
            </p>
          </div>

          <button type="submit" :disabled="savingUsername" class="primary-button w-full sm:w-auto">
            <Icon :name="savingUsername ? 'lucide:loader-2' : 'lucide:check'" class="h-4 w-4" :class="savingUsername ? 'animate-spin' : ''" />
            ذخیره نام کاربری
          </button>
        </form>
      </div>

      <!-- Change Password -->
      <div class="classic-panel">
        <div class="classic-panel-header">
          <span>تغییر رمز عبور</span>
          <Icon name="lucide:key-round" class="h-3.5 w-3.5 text-[#d7e6f9]" />
        </div>
        <form @submit.prevent="handleChangePassword" class="space-y-3 p-4">
          <div v-if="passwordError" class="rounded-[3px] border border-rose-300 dark:border-rose-700 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs font-bold text-rose-700 dark:text-rose-300">
            {{ passwordError }}
          </div>

          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">رمز عبور فعلی</label>
            <input
              v-model="passwordForm.currentPassword"
              type="password"
              autocomplete="current-password"
              class="form-control"
              placeholder="رمز عبور فعلی را وارد کنید"
            />
          </div>

          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">رمز عبور جدید</label>
              <input
                v-model="passwordForm.newPassword"
                type="password"
                autocomplete="new-password"
                class="form-control"
                placeholder="حداقل ۸ کاراکتر"
              />
            </div>
            <div>
              <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">تکرار رمز جدید</label>
              <input
                v-model="passwordForm.confirmPassword"
                type="password"
                autocomplete="new-password"
                class="form-control"
                placeholder="تکرار رمز جدید"
              />
            </div>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p class="text-[11px] text-[#516680] dark:text-slate-400">
              پس از تغییر رمز، سایر نشست‌های فعال بسته می‌شوند.
            </p>
            <button type="submit" :disabled="savingPassword" class="primary-button w-full sm:w-auto">
              <Icon :name="savingPassword ? 'lucide:loader-2' : 'lucide:shield-check'" class="h-4 w-4" :class="savingPassword ? 'animate-spin' : ''" />
              به‌روزرسانی رمز عبور
            </button>
          </div>
        </form>
      </div>
    </section>

    <!-- Active Sessions Panel -->
    <section v-if="profile" class="classic-panel">
      <div class="classic-panel-header">
        <div class="flex items-center gap-2">
          <span>نشست‌های فعال حساب</span>
          <span class="rounded-[2px] bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#e2eefb]">
            {{ formatNumber(profile.sessions.length) }} نشست
          </span>
        </div>
        <button
          v-if="otherSessionsCount > 0"
          @click="handleRevokeOtherSessions"
          :disabled="revokingSessions"
          class="rounded-[2px] border border-rose-300/60 bg-rose-600/90 hover:bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white transition disabled:opacity-50"
        >
          {{ revokingSessions ? 'در حال بستن...' : 'بستن سایر نشست‌ها' }}
        </button>
      </div>

      <div class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
        <div
          v-for="session in profile.sessions"
          :key="session.slot"
          class="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <div class="flex items-center gap-3">
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400">
              <Icon name="lucide:shield-check" class="h-4 w-4" />
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-xs font-bold text-[#14335c] dark:text-white">
                  نشست شماره {{ formatNumber(session.slot) }}
                </span>
                <span
                  v-if="session.isCurrent"
                  class="rounded-[2px] border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-400"
                >
                  نشست فعلی
                </span>
              </div>
              <p class="mt-0.5 text-[11px] text-[#516680] dark:text-slate-400">
                زمان ورود: <bdi>{{ formatDateTime(session.createdAt) }}</bdi>
              </p>
            </div>
          </div>
          <p class="text-[11px] font-medium text-[#516680] dark:text-slate-400">
            انقضا: <bdi>{{ toJalali(session.expiresAt) }}</bdi>
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
