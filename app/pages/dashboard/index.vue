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
    <!-- Classic Top Toolbar -->
    <header class="surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="page-heading">خلاصه وضعیت مالی</h1>
        <p class="page-kicker">گزارش دارایی، گردش ماهانه و وضعیت حساب‌های بانکی و نقدی</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
        <button @click="showTransferModal = true" class="secondary-button">
          <Icon name="lucide:arrow-left-right" class="h-4 w-4 text-[#2c5d9b] dark:text-primary-400" />
          انتقال وجه
        </button>
        <div class="inline-flex h-9 items-center rounded-[4px] border border-[#9db6d4] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-900 px-1 gap-1">
          <button @click="prevMonth" class="icon-button h-7 w-7" title="ماه قبل">
            <Icon name="lucide:chevron-right" class="h-4 w-4" />
          </button>
          <span class="min-w-28 text-center text-xs font-bold text-[#14335c] dark:text-slate-200">{{ getPersianMonthName(month) }} {{ year }}</span>
          <button @click="nextMonth" class="icon-button h-7 w-7" title="ماه بعد">
            <Icon name="lucide:chevron-left" class="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>

    <!-- Quick Links Bar -->
    <section class="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
      <NuxtLink to="/accounts" class="surface-interactive flex items-center gap-2.5 px-3.5 py-2.5">
        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#b9d1ee] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400">
          <Icon name="lucide:landmark" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-[#14335c] dark:text-slate-200">حساب‌های بانکی</p>
          <p class="text-[11px] text-[#516680] dark:text-slate-400">{{ dashboard?.bankAccounts?.length || 0 }} حساب فعال</p>
        </div>
      </NuxtLink>

      <NuxtLink to="/cash" class="surface-interactive flex items-center gap-2.5 px-3.5 py-2.5">
        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#b9d1ee] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-teal-700 dark:text-teal-400">
          <Icon name="lucide:wallet" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-[#14335c] dark:text-slate-200">کیف پول نقدی</p>
          <p class="text-[11px] text-[#516680] dark:text-slate-400">مدیریت وجوه نقد</p>
        </div>
      </NuxtLink>

      <NuxtLink to="/debts" class="surface-interactive flex items-center gap-2.5 px-3.5 py-2.5">
        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#b9d1ee] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-amber-700 dark:text-amber-400">
          <Icon name="lucide:hand-coins" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-[#14335c] dark:text-slate-200">بدهی و مطالبات</p>
          <p class="text-[11px] text-[#516680] dark:text-slate-400">پیگیری تعهدات</p>
        </div>
      </NuxtLink>

      <NuxtLink to="/crypto" class="surface-interactive flex items-center gap-2.5 px-3.5 py-2.5">
        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-[#b9d1ee] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-indigo-700 dark:text-indigo-400">
          <Icon name="tabler:currency-bitcoin" class="h-4 w-4" />
        </div>
        <div class="min-w-0">
          <p class="truncate text-xs font-bold text-[#14335c] dark:text-slate-200">سبد رمزارز</p>
          <p class="text-[11px] text-[#516680] dark:text-slate-400">دارایی‌های دیجیتال</p>
        </div>
      </NuxtLink>
    </section>

    <div v-if="status === 'pending'" class="grid grid-cols-1 gap-4 md:grid-cols-3">
      <div v-for="item in 3" :key="item" class="h-36 animate-pulse rounded-[4px] bg-slate-200/80 dark:bg-slate-800/80" />
    </div>

    <template v-else-if="dashboard">
      <!-- Classic Financial Summary Panel -->
      <section class="classic-panel">
        <div class="classic-panel-header">
          <span>وضعیت تراز و دارایی‌ها — {{ getPersianMonthName(month) }} {{ year }}</span>
          <span class="text-[11px] font-semibold text-[#d7e6f9]">واحد: ریال ایران</span>
        </div>

        <div class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 md:grid-cols-3 md:divide-y-0 md:divide-x md:divide-x-reverse">
          <!-- Total Assets Cell -->
          <div class="bg-gradient-to-b from-[#2f5f9c] to-[#1e4476] dark:from-[#1b3356] dark:to-[#132540] p-5 text-white flex flex-col justify-between">
            <div>
              <div class="mb-3 flex items-center justify-between">
                <span class="text-xs font-bold text-[#dce8f7]">کل دارایی در دسترس</span>
                <Icon name="lucide:badge-dollar-sign" class="h-5 w-5 text-amber-300" />
              </div>
              <p class="money max-w-full break-words text-xl sm:text-2xl font-black text-white">{{ formatCurrency(totalAssets) }}</p>
            </div>
            <div class="mt-4 space-y-2 border-t border-white/15 pt-3 text-xs">
              <div class="h-1.5 w-full overflow-hidden rounded-[2px] bg-white/15 flex">
                <div class="h-full bg-amber-300" :style="{ width: `${bankSharePercent}%` }" />
                <div class="h-full bg-teal-300" :style="{ width: `${cashSharePercent}%` }" />
              </div>
              <div class="flex flex-wrap justify-between gap-2 text-[#dce8f7]">
                <span>بانک: <bdi class="money font-bold text-white">{{ formatCurrency(dashboard.totalBankBalance) }}</bdi></span>
                <span>نقد: <bdi class="money font-bold text-white">{{ formatCurrency(dashboard.cashBalance) }}</bdi></span>
              </div>
            </div>
          </div>

          <!-- Monthly Income Cell -->
          <div class="p-5 flex flex-col justify-between bg-white dark:bg-[#121c2e]">
            <div>
              <div class="mb-3 flex items-center justify-between">
                <span class="text-xs font-bold text-[#516680] dark:text-slate-400">مجموع درآمد ماهانه</span>
                <span class="rounded-[2px] border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">درآمد (+)</span>
              </div>
              <p class="money max-w-full break-words text-xl font-extrabold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(totalIncome) }}</p>
            </div>
            <div class="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#e2ebf5] dark:border-slate-800 pt-3 text-xs text-[#516680] dark:text-slate-400">
              <span>بانکی: <bdi class="money font-bold text-slate-800 dark:text-slate-200">{{ formatCurrency(dashboard.monthlyIncome) }}</bdi></span>
              <span>نقدی: <bdi class="money font-bold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(dashboard.monthlyCashIncome) }}</bdi></span>
            </div>
          </div>

          <!-- Monthly Expense Cell -->
          <div class="p-5 flex flex-col justify-between bg-white dark:bg-[#121c2e]">
            <div>
              <div class="mb-3 flex items-center justify-between">
                <span class="text-xs font-bold text-[#516680] dark:text-slate-400">مجموع هزینه ماهانه</span>
                <span class="rounded-[2px] border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:text-rose-400">
                  {{ totalIncome > 0 ? `${expenseRatioPercent}٪ از درآمد` : 'هزینه (-)' }}
                </span>
              </div>
              <p class="money max-w-full break-words text-xl font-extrabold text-rose-700 dark:text-rose-400">{{ formatCurrency(totalExpenses) }}</p>
            </div>
            <div class="mt-4 space-y-2 border-t border-[#e2ebf5] dark:border-slate-800 pt-3">
              <div v-if="totalIncome > 0" class="h-1.5 w-full overflow-hidden rounded-[2px] bg-[#e6eef8] dark:bg-slate-800">
                <div class="h-full" :class="expenseRatioPercent >= 85 ? 'bg-rose-600' : 'bg-amber-500'" :style="{ width: `${expenseRatioPercent}%` }" />
              </div>
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-[#516680] dark:text-slate-400">
                <span>بانکی: <bdi class="money font-bold text-slate-800 dark:text-slate-200">{{ formatCurrency(dashboard.monthlyExpenses) }}</bdi></span>
                <span>نقدی: <bdi class="money font-bold text-rose-700 dark:text-rose-400">{{ formatCurrency(dashboard.monthlyCashExpenses) }}</bdi></span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Live Market Rates Panel -->
      <section class="classic-panel">
        <div class="classic-panel-header">
          <div class="flex items-center gap-2">
            <span>نرخ زنده ارز و طلا (ریال ایران)</span>
            <span v-if="marketUpdatedTime" class="text-[11px] font-normal text-[#d7e6f9]">· ساعت {{ marketUpdatedTime }}</span>
          </div>
          <div class="flex items-center gap-2">
            <NuxtLink to="/markets" class="text-[11px] font-bold text-amber-200 hover:underline">
              تابلوی کامل بازار &larr;
            </NuxtLink>
            <button
              @click="refreshMarket()"
              :disabled="marketStatus === 'pending'"
              class="inline-flex items-center gap-1 rounded-[3px] border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-white/20 transition"
              title="به‌روزرسانی قیمت‌ها"
            >
              <Icon name="lucide:refresh-cw" class="w-3 h-3" :class="marketStatus === 'pending' ? 'animate-spin' : ''" />
              بروزرسانی
            </button>
          </div>
        </div>

        <div v-if="marketStatus === 'pending' && !marketData" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 p-4">
          <div v-for="i in 5" :key="i" class="h-20 animate-pulse rounded-[3px] bg-slate-200/70 dark:bg-slate-800/70" />
        </div>

        <div v-else-if="marketData?.rates?.length" class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-2 lg:grid-cols-5 lg:divide-y-0 lg:divide-x lg:divide-x-reverse">
          <article
            v-for="rate in marketData.rates"
            :key="rate.id"
            class="p-4 hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40 transition-colors"
          >
            <div class="flex items-center justify-between gap-2 mb-2">
              <div class="flex items-center gap-2 min-w-0">
                <Icon
                  :name="rate.icon"
                  :mode="rate.icon.startsWith('flag:') ? 'svg' : undefined"
                  :class="rate.icon.startsWith('flag:')
                    ? 'h-[18px] w-[25px] shrink-0 rounded-[2px] border border-slate-300/80 dark:border-slate-600/80 shadow-2xs'
                    : 'h-4 w-4 shrink-0 text-[#2c5d9b] dark:text-primary-400'"
                />
                <div class="min-w-0">
                  <h3 class="truncate text-xs font-extrabold text-[#14335c] dark:text-slate-200">{{ rate.name }}</h3>
                  <span class="text-[10px] font-bold text-[#516680] dark:text-slate-400 uppercase">{{ rate.symbol }}</span>
                </div>
              </div>
              <span
                v-if="rate.change24h > 0"
                class="inline-flex items-center gap-0.5 rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold shrink-0"
                :class="rate.trend === 'up'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800'
                  : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-200 dark:border-rose-800'"
              >
                <bdi>{{ rate.change24h }}%</bdi>
              </span>
            </div>
            <div class="money text-sm sm:text-base font-black text-slate-900 dark:text-white">
              {{ formatCurrency(rate.price) }}
            </div>
          </article>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <!-- Bank Accounts Classic Panel -->
        <div class="classic-panel xl:col-span-2">
          <div class="classic-panel-header">
            <span>حساب‌های بانکی و سهم موجودی</span>
            <NuxtLink to="/accounts" class="text-[11px] font-bold text-amber-200 hover:underline">مشاهده همه &larr;</NuxtLink>
          </div>
          <div v-if="dashboard.bankAccounts.length" class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
            <NuxtLink
              v-for="account in dashboard.bankAccounts"
              :key="account.id"
              :to="`/accounts/${account.id}`"
              class="group grid grid-cols-[minmax(0,1fr)] gap-2 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-4 hover:bg-[#f4f8fd] dark:hover:bg-slate-800/40 transition-colors"
            >
              <div class="flex min-w-0 items-center gap-3">
                <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] bg-white dark:bg-slate-800 border border-[#b6c7dc] dark:border-slate-700 p-1.5">
                  <Icon :name="account.icon" class="h-6 w-6 object-contain" />
                </div>
                <div class="min-w-0 flex-1">
                  <span class="block truncate text-sm font-bold text-[#14335c] dark:text-slate-200 group-hover:text-[#2c5d9b] dark:group-hover:text-primary-400">{{ account.name }}</span>
                  <div v-if="totalPositiveBank > 0" class="mt-1.5 h-1.5 w-full max-w-xs overflow-hidden rounded-[2px] bg-[#e6eef8] dark:bg-slate-800">
                    <div class="h-full bg-[#3c70b4]" :style="{ width: `${accountShare(account.balance)}%` }" />
                  </div>
                </div>
              </div>
              <div class="flex items-center gap-2 sm:justify-end">
                <span v-if="accountShare(account.balance) > 0" class="rounded-[2px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-bold text-[#2c5d9b] dark:text-slate-300">{{ accountShare(account.balance) }}٪</span>
                <span class="money text-sm font-extrabold" :class="account.balance >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">{{ formatCurrency(account.balance) }}</span>
              </div>
            </NuxtLink>
          </div>
          <div v-else class="flex flex-col items-center justify-center py-10 text-center">
            <p class="text-sm font-semibold text-[#516680] dark:text-slate-300">هنوز حساب بانکی ثبت نشده است.</p>
            <NuxtLink to="/accounts" class="primary-button mt-3">ایجاد اولین حساب بانکی</NuxtLink>
          </div>
        </div>

        <!-- Side Column: Net Balance + Debts -->
        <div class="space-y-4">
          <div class="classic-panel">
            <div class="classic-panel-header">
              <span>تراز خالص {{ getPersianMonthName(month) }}</span>
              <span class="rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold" :class="dashboard.netBalance >= 0 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'">
                {{ dashboard.netBalance >= 0 ? 'مازاد' : 'کسری' }}
              </span>
            </div>
            <div class="p-4">
              <p class="money max-w-full break-words text-xl font-black" :class="dashboard.netBalance >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'">
                {{ formatCurrency(dashboard.netBalance) }}
              </p>
            </div>
          </div>

          <NuxtLink to="/debts" class="classic-panel block group hover:border-[#4b7ebc]">
            <div class="classic-panel-header">
              <span>خلاصه تعهدات و طلب‌ها</span>
              <span class="text-[11px] text-amber-200 group-hover:underline">جزئیات &larr;</span>
            </div>
            <div class="divide-y divide-[#d4e0ee] dark:divide-slate-800 text-xs">
              <div class="flex items-center justify-between px-4 py-3">
                <span class="font-bold text-[#516680] dark:text-slate-400">بدهی من (پرداخت‌نشده)</span>
                <strong class="money text-sm text-amber-700 dark:text-amber-400 font-extrabold">{{ formatCurrency(dashboard.debtsIOwe) }}</strong>
              </div>
              <div class="flex items-center justify-between px-4 py-3">
                <span class="font-bold text-[#516680] dark:text-slate-400">طلب من (دریافت‌نشده)</span>
                <strong class="money text-sm text-teal-700 dark:text-teal-400 font-extrabold">{{ formatCurrency(dashboard.debtsOwedToMe) }}</strong>
              </div>
            </div>
          </NuxtLink>
        </div>
      </section>
    </template>

    <TransferModal v-if="showTransferModal" @close="showTransferModal = false" @created="handleTransferCreated" />
  </div>
</template>
