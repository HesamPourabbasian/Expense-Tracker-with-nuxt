<script setup lang="ts">
import type { CashTransaction } from '~/types'
import { calculateCashBalance } from '#shared/utils/balance'

const { toJalali, getPersianDayName, formatCurrency } = useFormat()
const toast = useToast()
const { confirm } = useConfirm()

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
  const confirmed = await confirm({
    title: 'حذف تراکنش نقدی',
    message: 'آیا از حذف این تراکنش نقدی مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!confirmed) return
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
    <div class="surface flex flex-col items-stretch gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0">
        <h1 class="page-heading">کیف پول نقدی</h1>
        <p class="page-kicker">گردش اسکناس، وجوه دستی و تنظیم موجودی نقدی.</p>
      </div>
      <button @click="showTransactionModal = true" class="primary-button w-full sm:w-auto">
        <Icon name="lucide:plus" class="w-4 h-4" />
        تراکنش جدید
      </button>
    </div>

    <!-- Classic Cash KPI Panel -->
    <section class="classic-panel">
      <div class="classic-panel-header">
        <span>خلاصه موجودی و گردش نقدی</span>
        <span class="text-[11px] text-[#d7e6f9]">{{ allTransactions?.length || 0 }} تراکنش</span>
      </div>
      <div class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-3 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">موجودی نقد فعلی:</span>
          <span class="money text-base sm:text-lg font-black" :class="balance >= 0 ? 'text-[#14335c] dark:text-white' : 'text-rose-600 dark:text-rose-400'">
            {{ formatCurrency(balance) }}
          </span>
        </div>
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">کل ورودی نقدی:</span>
          <span class="money text-sm sm:text-base font-extrabold text-emerald-700 dark:text-emerald-400">
            {{ formatCurrency(totalCashIncome) }}
          </span>
        </div>
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">کل خروجی نقدی:</span>
          <span class="money text-sm sm:text-base font-extrabold text-rose-700 dark:text-rose-400">
            {{ formatCurrency(totalCashExpense) }}
          </span>
        </div>
      </div>
    </section>

    <!-- Filter & Search -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="segmented">
        <button @click="filterType = ''" :class="!filterType ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">همه</button>
        <button @click="filterType = 'income'" :class="filterType === 'income' ? 'bg-emerald-700 text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">درآمد</button>
        <button @click="filterType = 'expense'" :class="filterType === 'expense' ? 'bg-rose-700 text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">هزینه</button>
        <button @click="filterType = 'balance'" :class="filterType === 'balance' ? 'bg-sky-700 text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">موجودی</button>
      </div>

      <div class="relative w-full sm:w-64">
        <Icon name="lucide:search" class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="searchQuery" type="text" class="form-control pr-9 text-xs" placeholder="جستجو در تراکنش‌های نقدی..." />
      </div>
    </div>

    <div v-if="status === 'pending'" class="empty-state">
      <Icon name="line-md:loading-twotone-loop" class="mx-auto h-10 w-10 text-primary-600" />
      <p class="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">در حال دریافت تراکنش‌های نقدی...</p>
    </div>

    <div v-else-if="transactions?.length" class="classic-panel">
      <div class="classic-panel-header">
        <span>فهرست تراکنش‌های نقدی</span>
        <span class="text-[11px] text-[#d7e6f9]">{{ transactions.length }} ردیف</span>
      </div>
      <div class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
        <div
          v-for="t in transactions"
          :key="t.id"
          class="transaction-row flex items-center justify-between gap-3 p-3.5 sm:px-4 transition hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40"
          :class="t.type === 'balance' ? 'bg-sky-50/35 dark:bg-sky-950/15' : ''"
        >
          <div class="transaction-details flex min-w-0 items-center gap-3">
            <div
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border"
              :class="t.type === 'balance'
                ? 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-400 border-sky-200 dark:border-sky-800'
                : (t.type === 'income' ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' : 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-400 border-rose-200 dark:border-rose-800')"
            >
              <Icon :name="t.type === 'balance' ? 'lucide:coins' : (t.type === 'income' ? 'lucide:arrow-down-left' : 'lucide:arrow-up-right')" class="h-4 w-4" />
            </div>
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="break-words text-sm font-bold text-[#14335c] dark:text-white">
                  {{ t.description || (t.type === 'balance' ? 'تنظیم موجودی' : (t.type === 'income' ? 'درآمد نقدی' : 'هزینه نقدی')) }}
                </p>
                <span v-if="t.type === 'balance'" class="rounded-[2px] border border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 px-1.5 py-0.5 text-[10px] font-bold text-sky-800 dark:text-sky-300">
                  تنظیم موجودی
                </span>
              </div>
              <p class="text-xs text-[#516680] dark:text-slate-400 font-medium mt-0.5">
                <span class="font-bold text-slate-700 dark:text-slate-300">{{ getPersianDayName(t.date) }}،</span>
                {{ toJalali(t.date) }}
              </p>
            </div>
          </div>
          <div class="transaction-actions flex items-center gap-3">
            <p
              class="money whitespace-nowrap text-sm font-extrabold"
              :class="t.type === 'balance'
                ? (t.amount > 0 ? 'text-emerald-700 dark:text-emerald-400' : (t.amount < 0 ? 'text-rose-700 dark:text-rose-400' : 'text-sky-700 dark:text-sky-400'))
                : (t.type === 'income' ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400')"
            >
              <template v-if="t.type === 'balance'">
                {{ t.amount > 0 ? '+' : (t.amount < 0 ? '-' : '') }} {{ formatCurrency(Math.abs(t.amount)) }}
              </template>
              <template v-else>
                {{ t.type === 'income' ? '+' : '-' }} {{ formatCurrency(t.amount) }}
              </template>
            </p>
            <div class="flex items-center gap-1">
              <button @click="editTransaction = t" class="icon-button h-8 w-8" title="ویرایش">
                <Icon name="lucide:pencil" class="w-4 h-4" />
              </button>
              <button @click="deleteTransaction(t.id)" class="icon-button h-8 w-8 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-200" title="حذف">
                <Icon name="lucide:trash-2" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#b6c7dc] bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] mb-3">
        <Icon name="lucide:wallet" class="w-6 h-6" />
      </div>
      <h3 class="font-bold text-[#14335c] dark:text-slate-200">تراکنش نقدی ثبت نشده</h3>
      <p class="mt-1 text-xs text-[#516680] dark:text-slate-400">گردش پول نقد و اسکناس‌های خود را اینجا ثبت کن.</p>
      <button v-if="!filterType && !searchQuery" @click="showTransactionModal = true" class="primary-button mt-4">
        <Icon name="lucide:plus" class="w-4 h-4" />
        ثبت اولین تراکنش نقدی
      </button>
    </div>

    <CashTransactionModal v-if="showTransactionModal" :current-balance="balance" @close="showTransactionModal = false" @created="handleCreated" />
    <CashTransactionEditModal v-if="editTransaction" :transaction="editTransaction" @close="editTransaction = null" @updated="handleUpdated" />
  </div>
</template>
