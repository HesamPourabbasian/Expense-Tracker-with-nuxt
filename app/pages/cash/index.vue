<script setup lang="ts">
import type { CashTransaction } from '~/types'
import { calculateCashBalance } from '#shared/utils/balance'

const { toJalali, getPersianDayName, formatCurrency } = useFormat()
const toast = useToast()

const showTransactionModal = ref(false)
const editTransaction = ref<CashTransaction | null>(null)
const filterType = ref<string>('')
const searchQuery = ref('')

const { data: allTransactions, status, refresh } = await useFetch<CashTransaction[]>('/api/cash/transactions')

const transactions = computed(() => {
  const list = allTransactions.value || []
  const byType = filterType.value ? list.filter(t => t.type === filterType.value) : list
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return byType
  return byType.filter(t => (t.description || '').toLowerCase().includes(q))
})

const balance = computed(() => {
  if (!allTransactions.value) return 0
  return calculateCashBalance(allTransactions.value)
})

const totalCashIncome = computed(() =>
  (allTransactions.value || []).filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0)
)

const totalCashExpense = computed(() =>
  (allTransactions.value || []).filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0)
)

async function deleteTransaction(id: number) {
  if (!confirm('آیا مطمئن هستید؟')) return
  try {
    await $fetch(`/api/cash/transactions/${id}`, { method: 'DELETE' })
    toast.success('تراکنش حذف شد')
    refresh()
  } catch (e: any) {
    toast.error('خطا در حذف تراکنش')
  }
}

async function handleCreated() {
  showTransactionModal.value = false
  await refresh()
  toast.success('تراکنش جدید اضافه شد')
}

async function handleUpdated() {
  editTransaction.value = null
  await refresh()
  toast.success('تراکنش ویرایش شد')
}
</script>

<template>
  <div class="page-shell">
    <div class="flex flex-col items-stretch gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="min-w-0">
        <p class="mb-1 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">پول نقد فیزیکی</p>
        <h1 class="page-heading">کیف پول نقدی</h1>
        <p class="page-kicker">گردش اسکناس، وجوه دستی و تنظیم موجودی نقدی.</p>
      </div>
      <button
        @click="showTransactionModal = true"
        class="primary-button w-full sm:w-auto"
      >
        <Icon name="lucide:plus" class="w-4 h-4" />
        تراکنش جدید
      </button>
    </div>

    <!-- Cash KPI Strip -->
    <section class="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <div class="surface p-5 flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">موجودی نقد فعلی</p>
          <p class="money mt-1.5 text-lg sm:text-xl font-black" :class="balance >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">
            {{ formatCurrency(balance) }}
          </p>
        </div>
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400">
          <Icon name="lucide:wallet" class="h-5 w-5" />
        </div>
      </div>

      <div class="surface p-5 flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">کل ورودی نقدی</p>
          <p class="money mt-1.5 text-lg sm:text-xl font-black text-emerald-600 dark:text-emerald-400">
            {{ formatCurrency(totalCashIncome) }}
          </p>
        </div>
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
          <Icon name="lucide:arrow-down-left" class="h-5 w-5" />
        </div>
      </div>

      <div class="surface p-5 flex items-center justify-between gap-3">
        <div>
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">کل خروجی نقدی</p>
          <p class="money mt-1.5 text-lg sm:text-xl font-black text-rose-600 dark:text-rose-400">
            {{ formatCurrency(totalCashExpense) }}
          </p>
        </div>
        <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
          <Icon name="lucide:arrow-up-right" class="h-5 w-5" />
        </div>
      </div>
    </section>

    <!-- Filter & Search -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="segmented">
        <button
          @click="filterType = ''"
          :class="!filterType ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-sm font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
        >همه</button>
        <button
          @click="filterType = 'income'"
          :class="filterType === 'income' ? 'bg-emerald-600 text-white shadow-sm font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
        >درآمد</button>
        <button
          @click="filterType = 'expense'"
          :class="filterType === 'expense' ? 'bg-rose-600 text-white shadow-sm font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
        >هزینه</button>
        <button
          @click="filterType = 'balance'"
          :class="filterType === 'balance' ? 'bg-sky-600 text-white shadow-sm font-bold' : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'"
        >موجودی</button>
      </div>

      <div class="relative w-full sm:w-64">
        <Icon name="lucide:search" class="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="searchQuery"
          type="text"
          class="form-control pr-10 text-xs"
          placeholder="جستجو در تراکنش‌های نقدی..."
        />
      </div>
    </div>

    <div v-if="status === 'pending'" class="empty-state">
      <Icon name="line-md:loading-twotone-loop" class="mx-auto h-10 w-10 text-emerald-600" />
      <p class="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">در حال دریافت تراکنش‌های نقدی...</p>
    </div>

    <!-- Transactions -->
    <div v-else-if="transactions?.length" class="surface divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
      <div
        v-for="t in transactions"
        :key="t.id"
        class="transaction-row flex items-center justify-between gap-3 p-4 sm:p-5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
        :class="t.type === 'balance' ? 'bg-sky-50/25 dark:bg-sky-950/15' : ''"
      >
        <div class="transaction-details flex min-w-0 items-center gap-3.5">
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition"
            :class="t.type === 'balance'
              ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 ring-1 ring-sky-500/20'
              : (t.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 ring-1 ring-emerald-500/20' : 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 ring-1 ring-rose-500/20')"
          >
            <Icon
              :name="t.type === 'balance' ? 'lucide:coins' : (t.type === 'income' ? 'lucide:arrow-down-left' : 'lucide:arrow-up-right')"
              class="h-5 w-5"
            />
          </div>
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="break-words text-sm font-bold text-slate-900 dark:text-white">
                {{ t.description || (t.type === 'balance' ? 'تنظیم موجودی' : (t.type === 'income' ? 'درآمد نقدی' : 'هزینه نقدی')) }}
              </p>
              <span
                v-if="t.type === 'balance'"
                class="inline-flex items-center gap-1 rounded-md bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 text-[11px] font-bold text-sky-800 dark:text-sky-300 border border-sky-200/60 dark:border-sky-800/50"
              >
                <Icon name="lucide:coins" class="h-3 w-3 text-sky-600 dark:text-sky-400" />
                تنظیم موجودی
              </span>
            </div>
            <p class="text-xs text-slate-400 dark:text-slate-400 font-medium mt-0.5">
              <span class="font-semibold text-slate-700 dark:text-slate-300">{{ getPersianDayName(t.date) }}،</span>
              {{ toJalali(t.date) }}
            </p>
          </div>
        </div>
        <div class="transaction-actions flex items-center gap-3">
          <p
            class="money whitespace-nowrap text-sm sm:text-base font-extrabold"
            :class="t.type === 'balance'
              ? (t.amount > 0 ? 'text-emerald-600 dark:text-emerald-400' : (t.amount < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-sky-600 dark:text-sky-400'))
              : (t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400')"
          >
            <template v-if="t.type === 'balance'">
              {{ t.amount > 0 ? '+' : (t.amount < 0 ? '-' : '') }} {{ formatCurrency(Math.abs(t.amount)) }}
            </template>
            <template v-else>
              {{ t.type === 'income' ? '+' : '-' }} {{ formatCurrency(t.amount) }}
            </template>
          </p>
          <div class="flex items-center gap-1">
            <button @click="editTransaction = t" class="icon-button h-9 w-9 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="ویرایش">
              <Icon name="lucide:pencil" class="w-4 h-4" />
            </button>
            <button @click="deleteTransaction(t.id)" class="icon-button h-9 w-9 text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400" title="حذف">
              <Icon name="lucide:trash-2" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
        <Icon name="lucide:wallet" class="w-7 h-7" />
      </div>
      <h3 class="font-bold text-slate-800 dark:text-slate-200">تراکنش نقدی ثبت نشده</h3>
      <p class="mt-1 text-xs text-slate-400">گردش پول نقد و اسکناس‌های خود را اینجا ثبت کن.</p>
      <button v-if="!filterType && !searchQuery" @click="showTransactionModal = true" class="primary-button mt-5">
        <Icon name="lucide:plus" class="w-4 h-4" />
        ثبت اولین تراکنش نقدی
      </button>
    </div>

    <CashTransactionModal v-if="showTransactionModal" :current-balance="balance" @close="showTransactionModal = false" @created="handleCreated" />
    <CashTransactionEditModal v-if="editTransaction" :transaction="editTransaction" @close="editTransaction = null" @updated="handleUpdated" />
  </div>
</template>
