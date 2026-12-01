<script setup lang="ts">
import type { DashboardData, MarketPricesResponse } from '~/types'
import moment from 'jalali-moment'

const { formatCurrency, getPersianMonthName } = useFormat()
const toast = useToast()
const currentJalali = moment()
const year = ref(Number(currentJalali.format('jYYYY')))
const month = ref(Number(currentJalali.format('jMM')))
const showTransferModal = ref(false)

const { data: dashboard, status, refresh: refreshDashboard } = await useFetch<DashboardData>('/api/dashboard', {
  query: { year, month }
})

const { data: marketData, status: marketStatus, refresh: refreshMarket } = await useFetch<MarketPricesResponse>('/api/market/prices')

const totalAssets = computed(() => (dashboard.value?.totalBankBalance || 0) + (dashboard.value?.cashBalance || 0))
const totalIncome = computed(() => (dashboard.value?.monthlyIncome || 0) + (dashboard.value?.monthlyCashIncome || 0))
const totalExpenses = computed(() => (dashboard.value?.monthlyExpenses || 0) + (dashboard.value?.monthlyCashExpenses || 0))

const bankSharePercent = computed(() => {
  const bank = Math.max(0, dashboard.value?.totalBankBalance || 0)
  const cash = Math.max(0, dashboard.value?.cashBalance || 0)
  const total = bank + cash
  return total > 0 ? Math.round((bank / total) * 100) : 0
})

const cashSharePercent = computed(() => {
  const bank = Math.max(0, dashboard.value?.totalBankBalance || 0)
  const cash = Math.max(0, dashboard.value?.cashBalance || 0)
  const total = bank + cash
  return total > 0 ? 100 - bankSharePercent.value : 0
})

const expenseRatioPercent = computed(() => {
  if (totalIncome.value <= 0) return totalExpenses.value > 0 ? 100 : 0
  return Math.min(100, Math.round((totalExpenses.value / totalIncome.value) * 100))
})

const totalPositiveBank = computed(() =>
  (dashboard.value?.bankAccounts || []).reduce((sum, acc) => sum + Math.max(0, acc.balance), 0)
)

const marketUpdatedTime = computed(() => {
  if (!marketData.value?.updatedAt) return ''
  return new Intl.DateTimeFormat('fa-IR', { hour: '2-digit', minute: '2-digit' }).format(new Date(marketData.value.updatedAt))
})

function accountShare(balance: number): number {
  if (balance <= 0 || totalPositiveBank.value <= 0) return 0
  return Math.round((balance / totalPositiveBank.value) * 100)
}

function prevMonth() {
  if (month.value === 1) {
    month.value = 12
    year.value--
  } else month.value--
}

function nextMonth() {
  if (month.value === 12) {
    month.value = 1
    year.value++
  } else month.value++
}

async function handleTransferCreated() {
  showTransferModal.value = false
  await refreshDashboard()
  toast.success('انتقال وجه با موفقیت انجام شد')
}
</script>

<template>
  <div class="page-shell">
    <header class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p class="mb-1 text-xs font-bold uppercase tracking-wider text-primary-700 dark:text-primary-400">نمای کلی مالی</p>
        <h1 class="page-heading">سلام، امروز حسابت چطوره؟</h1>
        <p class="page-kicker">موجودی‌ها، جریان درآمد و هزینه‌ها را در یک نگاه رصد کن.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
        <button
          @click="showTransferModal = true"
          class="secondary-button min-h-11 px-4 text-xs sm:text-sm"
        >
          <Icon name="lucide:arrow-left-right" class="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          انتقال وجه
        </button>
        <div class="surface flex h-11 items-center p-1 gap-1 border-slate-200/90 dark:border-slate-800">
          <button @click="prevMonth" class="icon-button h-9 w-9 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white" title="ماه قبل">
            <Icon name="lucide:chevron-right" class="h-4 w-4" />
          </button>
          <span class="min-w-28 sm:min-w-32 text-center text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200">{{ getPersianMonthName(month) }} {{ year }}</span>
          <button @click="nextMonth" class="icon-button h-9 w-9 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white" title="ماه بعد">
            <Icon name="lucide:chevron-left" class="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>

    <!-- Quick Navigation Strip -->
    <section class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      <NuxtLink to="/accounts" class="surface-interactive flex items-center gap-3 px-4 py-3 group">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400">
          <Icon name="lucide:landmark" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">حساب‌های بانکی</p>
          <p class="text-[11px] text-slate-400">{{ dashboard?.bankAccounts?.length || 0 }} حساب فعال</p>
        </div>
      </NuxtLink>

      <NuxtLink to="/cash" class="surface-interactive flex items-center gap-3 px-4 py-3 group">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
          <Icon name="lucide:wallet" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">کیف پول نقدی</p>
          <p class="text-[11px] text-slate-400">اسکناس و نقدینگی</p>
        </div>
      </NuxtLink>

      <NuxtLink to="/debts" class="surface-interactive flex items-center gap-3 px-4 py-3 group">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
          <Icon name="lucide:hand-coins" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">بدهی و طلب‌ها</p>
          <p class="text-[11px] text-slate-400">پیگیری تعهدات</p>
        </div>
      </NuxtLink>

      <NuxtLink to="/crypto" class="surface-interactive flex items-center gap-3 px-4 py-3 group">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
          <Icon name="tabler:currency-bitcoin" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">سبد رمزارز</p>
          <p class="text-[11px] text-slate-400">دارایی‌های دیجیتال</p>
        </div>
      </NuxtLink>
    </section>

    <div v-if="status === 'pending'" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="item in 3" :key="item" class="h-48 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
    </div>

    <template v-else-if="dashboard">
      <section class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <!-- Hero Total Assets Card -->
        <div class="surface relative overflow-hidden border-slate-800 bg-gradient-to-br from-slate-950 via-[var(--hero-via)] to-slate-950 p-6 text-white shadow-xl shadow-primary-950/20 sm:p-7 md:col-span-2 xl:col-span-1 ring-1 ring-white/10">
          <div class="pointer-events-none absolute -left-12 -top-12 h-36 w-36 rounded-full bg-primary-500/20 blur-2xl" />
          <div class="pointer-events-none absolute -bottom-12 -right-10 h-32 w-32 rounded-full bg-primary-400/15 blur-2xl" />

          <div class="relative z-10 flex h-full flex-col justify-between">
            <div>
              <div class="mb-5 flex items-center justify-between">
                <span class="text-xs font-semibold text-slate-300">کل دارایی در دسترس</span>
                <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-500/20 text-primary-300 ring-1 ring-primary-400/30">
                  <Icon name="lucide:badge-dollar-sign" class="h-5 w-5" />
                </div>
              </div>
              <p class="money max-w-full break-words text-2xl font-black tracking-tight sm:text-3xl text-white">{{ formatCurrency(totalAssets) }}</p>
            </div>

            <div class="mt-6 space-y-2.5 border-t border-white/10 pt-4">
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-white/10 flex">
                <div class="h-full bg-primary-400 transition-all duration-300" :style="{ width: `${bankSharePercent}%` }" />
                <div class="h-full bg-teal-300 transition-all duration-300" :style="{ width: `${cashSharePercent}%` }" />
              </div>
              <div class="grid grid-cols-1 gap-1.5 text-xs font-medium text-slate-300 sm:grid-cols-2">
                <span class="flex items-center justify-between sm:justify-start gap-1.5">
                  <span class="inline-flex items-center gap-1.5">
                    <span class="h-2 w-2 rounded-full bg-primary-400" />
                    بانک:
                  </span>
                  <bdi class="money font-bold text-white">{{ formatCurrency(dashboard.totalBankBalance) }}</bdi>
                </span>
                <span class="flex items-center justify-between sm:justify-start gap-1.5">
                  <span class="inline-flex items-center gap-1.5">
                    <span class="h-2 w-2 rounded-full bg-teal-300" />
                    نقد:
                  </span>
                  <bdi class="money font-bold text-white">{{ formatCurrency(dashboard.cashBalance) }}</bdi>
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Monthly Income Card -->
        <div class="surface flex flex-col justify-between p-6">
          <div>
            <div class="mb-5 flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20 dark:ring-emerald-500/30">
                <Icon name="lucide:trending-up" class="h-5 w-5" />
              </div>
              <span class="rounded-full bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">{{ getPersianMonthName(month) }}</span>
            </div>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400">مجموع درآمد</p>
            <p class="money mt-1.5 max-w-full break-words text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">{{ formatCurrency(totalIncome) }}</p>
          </div>

          <div class="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-3.5 text-xs">
            <span class="text-slate-400 dark:text-slate-500">
              بانکی: <bdi class="money font-semibold text-slate-700 dark:text-slate-300">{{ formatCurrency(dashboard.monthlyIncome) }}</bdi>
            </span>
            <span class="text-slate-400 dark:text-slate-500">
              نقدی: <bdi class="money font-semibold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(dashboard.monthlyCashIncome) }}</bdi>
            </span>
          </div>
        </div>

        <!-- Monthly Expense Card -->
        <div class="surface flex flex-col justify-between p-6">
          <div>
            <div class="mb-5 flex items-center justify-between">
              <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/20 dark:ring-rose-500/30">
                <Icon name="lucide:trending-down" class="h-5 w-5" />
              </div>
              <span class="rounded-full bg-rose-50 dark:bg-rose-950/60 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-400">
                {{ totalIncome > 0 ? `${expenseRatioPercent}٪ از درآمد` : getPersianMonthName(month) }}
              </span>
            </div>
            <p class="text-xs font-medium text-slate-500 dark:text-slate-400">مجموع هزینه</p>
            <p class="money mt-1.5 max-w-full break-words text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">{{ formatCurrency(totalExpenses) }}</p>
          </div>

          <div class="mt-5 space-y-2 border-t border-slate-100 dark:border-slate-800/80 pt-3.5">
            <div v-if="totalIncome > 0" class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                class="h-full rounded-full transition-all duration-300"
                :class="expenseRatioPercent >= 85 ? 'bg-rose-500' : 'bg-amber-500'"
                :style="{ width: `${expenseRatioPercent}%` }"
              />
            </div>
            <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span class="text-slate-400 dark:text-slate-500">
                بانکی: <bdi class="money font-semibold text-slate-700 dark:text-slate-300">{{ formatCurrency(dashboard.monthlyExpenses) }}</bdi>
              </span>
              <span class="text-slate-400 dark:text-slate-500">
                نقدی: <bdi class="money font-semibold text-rose-600 dark:text-rose-400">{{ formatCurrency(dashboard.monthlyCashExpenses) }}</bdi>
              </span>
            </div>
          </div>
        </div>
      </section>

      <!-- Live Market Rates in Iranian Rial -->
      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <div class="flex flex-wrap items-center gap-2">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <h2 class="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">نرخ زنده ارز و طلا</h2>
            <span class="rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">ریال ایران</span>
            <span v-if="marketUpdatedTime" class="text-[11px] font-medium text-slate-400">· ساعت {{ marketUpdatedTime }}</span>
          </div>
          <button
            @click="refreshMarket()"
            :disabled="marketStatus === 'pending'"
            class="icon-button h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition"
            title="به‌روزرسانی قیمت‌ها"
          >
            <Icon name="lucide:refresh-cw" class="w-3.5 h-3.5" :class="marketStatus === 'pending' ? 'animate-spin text-emerald-600' : ''" />
          </button>
        </div>

        <div v-if="marketStatus === 'pending' && !marketData" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <div v-for="i in 5" :key="i" class="surface p-4 animate-pulse h-28 bg-slate-200/60 dark:bg-slate-800/60" />
        </div>

        <div v-else-if="marketData?.rates?.length" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          <article
            v-for="rate in marketData.rates"
            :key="rate.id"
            class="surface-interactive p-4"
          >
            <div class="flex items-start justify-between gap-2 mb-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <div
                  class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1"
                  :class="{
                    'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20': rate.color === 'emerald',
                    'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 ring-blue-500/20': rate.color === 'blue',
                    'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 ring-rose-500/20': rate.color === 'rose',
                    'bg-teal-50 dark:bg-teal-950/50 text-teal-600 dark:text-teal-400 ring-teal-500/20': rate.color === 'teal',
                    'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 ring-amber-500/20': rate.color === 'amber'
                  }"
                >
                  <Icon :name="rate.icon" class="h-5 w-5" />
                </div>
                <div class="min-w-0">
                  <h3 class="truncate text-xs font-extrabold text-slate-800 dark:text-slate-200">{{ rate.name }}</h3>
                  <span class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{{ rate.symbol }}</span>
                </div>
              </div>

              <span
                v-if="rate.change24h > 0"
                class="inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10px] font-bold shrink-0"
                :class="rate.trend === 'up'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'"
              >
                <Icon
                  :name="rate.trend === 'up' ? 'lucide:trending-up' : 'lucide:trending-down'"
                  class="h-3 w-3"
                />
                <bdi>{{ rate.change24h }}%</bdi>
              </span>
            </div>

            <div class="money text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight">
              {{ formatCurrency(rate.price) }}
            </div>
          </article>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <!-- Bank Accounts Card -->
        <div class="surface p-6 xl:col-span-2">
          <div class="mb-5 flex items-center justify-between">
            <div>
              <h2 class="font-extrabold text-slate-900 dark:text-white">حساب‌های بانکی</h2>
              <p class="mt-0.5 text-xs text-slate-400">موجودی فعلی و سهم هر حساب از دارایی بانکی</p>
            </div>
            <NuxtLink to="/accounts" class="text-xs font-bold text-primary-700 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-300 transition">مشاهده همه &larr;</NuxtLink>
          </div>
          <div v-if="dashboard.bankAccounts.length" class="divide-y divide-slate-100 dark:divide-slate-800/80">
            <NuxtLink
              v-for="account in dashboard.bankAccounts"
              :key="account.id"
              :to="`/accounts/${account.id}`"
              class="group grid grid-cols-[minmax(0,1fr)] gap-2 py-4 first:pt-0 last:pb-0 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 transition"
            >
              <div class="flex min-w-0 items-center gap-3.5">
                <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-sm p-1.5 group-hover:scale-105 group-hover:border-primary-500/50 transition-all">
                  <Icon :name="account.icon" class="h-6 w-6 object-contain" />
                </div>
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="truncate text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">{{ account.name }}</span>
                    <span v-if="accountShare(account.balance) > 0" class="text-[11px] font-semibold text-slate-400 sm:hidden">{{ accountShare(account.balance) }}٪</span>
                  </div>
                  <div v-if="totalPositiveBank > 0" class="mt-2 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div class="h-full rounded-full bg-primary-500/85 transition-all duration-300" :style="{ width: `${accountShare(account.balance)}%` }" />
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 sm:justify-end">
                <span v-if="accountShare(account.balance) > 0" class="hidden rounded-md bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-slate-500 dark:text-slate-400 sm:inline-block">{{ accountShare(account.balance) }}٪</span>
                <span class="money text-sm font-bold" :class="account.balance >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">{{ formatCurrency(account.balance) }}</span>
              </div>
            </NuxtLink>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-10 text-center">
            <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400">
              <Icon name="lucide:landmark" class="h-6 w-6" />
            </div>
            <p class="text-sm font-semibold text-slate-600 dark:text-slate-300">هنوز حساب بانکی ثبت نشده است.</p>
            <NuxtLink to="/accounts" class="primary-button mt-4 min-h-10 px-4 text-xs">ایجاد اولین حساب بانکی</NuxtLink>
          </div>
        </div>

        <div class="space-y-4">
          <!-- Monthly Net Balance -->
          <div class="surface p-6">
            <div class="mb-3 flex items-center justify-between">
              <p class="text-xs font-medium text-slate-500 dark:text-slate-400">تراز خالص {{ getPersianMonthName(month) }}</p>
              <span
                class="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                :class="dashboard.netBalance >= 0
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'"
              >
                {{ dashboard.netBalance >= 0 ? 'مازاد ماهانه' : 'کسری ماهانه' }}
              </span>
            </div>
            <p class="money mt-1 max-w-full break-words text-xl font-extrabold sm:text-2xl" :class="dashboard.netBalance >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'">{{ formatCurrency(dashboard.netBalance) }}</p>
          </div>

          <!-- Open Debts Card -->
          <NuxtLink to="/debts" class="surface-interactive block p-6 group">
            <div class="mb-4 flex items-center justify-between">
              <h2 class="font-extrabold text-slate-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">تعهدات و طلب‌ها</h2>
              <Icon name="lucide:arrow-up-left" class="h-4 w-4 text-slate-400 group-hover:text-primary-700 dark:group-hover:text-primary-400 transition" />
            </div>
            <div class="space-y-2.5 text-sm">
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2.5 border border-amber-200/60 dark:border-amber-800/40">
                <span class="text-xs font-semibold text-amber-900 dark:text-amber-300">بدهی من</span>
                <strong class="money text-amber-700 dark:text-amber-400 font-bold">{{ formatCurrency(dashboard.debtsIOwe) }}</strong>
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 px-3 py-2.5 border border-teal-200/60 dark:border-teal-800/40">
                <span class="text-xs font-semibold text-teal-900 dark:text-teal-300">طلب من</span>
                <strong class="money text-teal-700 dark:text-teal-400 font-bold">{{ formatCurrency(dashboard.debtsOwedToMe) }}</strong>
              </div>
            </div>
          </NuxtLink>
        </div>
      </section>
    </template>

    <TransferModal v-if="showTransferModal" @close="showTransferModal = false" @created="handleTransferCreated" />
  </div>
</template>
