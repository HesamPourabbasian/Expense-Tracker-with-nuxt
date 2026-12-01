<script setup lang="ts">
import type { Debt } from '~/types'

const { toJalali, getPersianDayName, formatCurrency } = useFormat()
const toast = useToast()
const { confirm } = useConfirm()

const showCreateModal = ref(false)
const editDebt = ref<Debt | null>(null)
const settleDebt = ref<Debt | null>(null)
const filterType = ref<string>('')
const filterStatus = ref<string>('')
const searchQuery = ref('')

const { data: allDebts, status, refresh } = await useFetch<Debt[]>('/api/debts')
const debts = computed(() => {
  const list = allDebts.value || []
  const q = searchQuery.value.trim().toLowerCase()
  return list.filter((debt) => {
    if (filterType.value && debt.type !== filterType.value) return false
    if (filterStatus.value && debt.status !== filterStatus.value) return false
    if (q && !debt.person.toLowerCase().includes(q) && !(debt.description || '').toLowerCase().includes(q)) return false
    return true
  })
})

const netObligation = computed(() => totalOwedToMe.value - totalIOwe.value)

const totalIOwe = computed(() => {
  if (!allDebts.value) return 0
  return allDebts.value
    .filter(d => d.type === 'I_OWE' && d.status === 'pending')
    .reduce((acc, d) => acc + d.amount, 0)
})

const totalOwedToMe = computed(() => {
  if (!allDebts.value) return 0
  return allDebts.value
    .filter(d => d.type === 'OWED_TO_ME' && d.status === 'pending')
    .reduce((acc, d) => acc + d.amount, 0)
})

async function deleteDebt(d: Debt) {
  const message = d.status === 'paid'
    ? 'آیا از حذف این تعهد مطمئن هستید؟ تراکنش مالی ثبت‌شده نیز حذف و موجودی حساب اصلاح خواهد شد.'
    : 'آیا از حذف این تعهد مطمئن هستید؟'

  const confirmed = await confirm({
    title: 'حذف تعهد مالی',
    message,
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!confirmed) return
  try {
    await $fetch(`/api/debts/${d.id}`, { method: 'DELETE' })
    toast.success('تعهد حذف و موجودی حساب اصلاح شد')
    refresh()
  } catch (e: any) {
    toast.error('خطا در حذف تعهد')
  }
}

function openSettle(d: Debt) {
  settleDebt.value = d
}

async function revertPaid(d: Debt) {
  const confirmed = await confirm({
    title: 'بازگردانی وضعیت تسویه',
    message: 'آیا می‌خواهید وضعیت این مورد را به «در انتظار» تغییر دهید؟\nتراکنش مالی ثبت‌شده حذف و مبلغ به موجودی حساب/کیف پول بازمی‌گردد.',
    confirmLabel: 'بله، بازگردانده شود',
    tone: 'warning'
  })
  if (!confirmed) return

  try {
    await $fetch(`/api/debts/${d.id}`, {
      method: 'PATCH',
      body: { status: 'pending' }
    })
    toast.success('تعهد به وضعیت در انتظار بازگشت و تراکنش حذف شد')
    await refresh()
  } catch (e: any) {
    toast.error('خطا در بازگردانی وضعیت تعهد')
  }
}

async function handleCreated() {
  showCreateModal.value = false
  await refresh()
  toast.success('تعهد جدید ثبت شد')
}

async function handleUpdated() {
  editDebt.value = null
  await refresh()
  toast.success('تعهد ویرایش شد')
}

async function handlePaid() {
  settleDebt.value = null
  await refresh()
  toast.success('تسویه با موفقیت انجام شد و تراکنش ثبت گردید')
}
</script>

<template>
  <div class="page-shell">
    <div class="surface flex flex-col items-stretch gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0">
        <h1 class="page-heading">بدهی‌ها و طلب‌ها</h1>
        <p class="page-kicker">تعهدات باز، موعدها و مطالبات تسویه‌شده را دنبال کنید.</p>
      </div>
      <button @click="showCreateModal = true" class="primary-button w-full sm:w-auto">
        <Icon name="lucide:plus" class="w-4 h-4" />
        ثبت تعهد جدید
      </button>
    </div>

    <!-- Classic Summary Panel -->
    <div class="classic-panel">
      <div class="classic-panel-header">
        <span>خلاصه تعهدات مالی</span>
        <span class="text-[11px] text-[#d7e6f9]">{{ allDebts?.length || 0 }} پرونده</span>
      </div>
      <div class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 md:grid-cols-3 md:divide-y-0 md:divide-x md:divide-x-reverse">
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">بدهی‌های من (باز):</span>
          <span class="money text-base sm:text-lg font-extrabold text-amber-700 dark:text-amber-400">{{ formatCurrency(totalIOwe) }}</span>
        </div>
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">طلب‌های من (باز):</span>
          <span class="money text-base sm:text-lg font-extrabold text-teal-700 dark:text-teal-400">{{ formatCurrency(totalOwedToMe) }}</span>
        </div>
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">خالص تعهدات باز:</span>
          <span class="money text-base sm:text-lg font-extrabold" :class="netObligation >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'">
            {{ formatCurrency(netObligation) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Filter & Search -->
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div class="flex flex-wrap items-center gap-2">
        <div class="segmented">
          <button @click="filterType = ''" :class="!filterType ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">همه</button>
          <button @click="filterType = 'I_OWE'" :class="filterType === 'I_OWE' ? 'bg-amber-600 text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">بدهی من</button>
          <button @click="filterType = 'OWED_TO_ME'" :class="filterType === 'OWED_TO_ME' ? 'bg-teal-700 text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">طلب من</button>
        </div>

        <div class="segmented">
          <button @click="filterStatus = ''" :class="!filterStatus ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">همه وضعیت‌ها</button>
          <button @click="filterStatus = 'pending'" :class="filterStatus === 'pending' ? 'bg-[#24384e] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">در انتظار</button>
          <button @click="filterStatus = 'paid'" :class="filterStatus === 'paid' ? 'bg-emerald-700 text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">تسویه‌شده</button>
        </div>
      </div>

      <div class="relative w-full lg:w-64">
        <Icon name="lucide:search" class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input v-model="searchQuery" type="text" class="form-control pr-9 text-xs" placeholder="جستجوی شخص یا توضیحات..." />
      </div>
    </div>

    <div v-if="status === 'pending'" class="empty-state">
      <Icon name="line-md:loading-twotone-loop" class="mx-auto h-10 w-10 text-emerald-600" />
      <p class="text-sm font-medium text-slate-500 dark:text-slate-400 mt-2">در حال دریافت تعهدات مالی...</p>
    </div>

    <!-- Debts List -->
    <div v-else-if="debts?.length" class="surface divide-y divide-slate-100 dark:divide-slate-800/80 overflow-hidden">
      <div
        v-for="d in debts"
        :key="d.id"
        class="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4 sm:p-5 transition hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
        :class="d.status === 'paid' ? 'opacity-70 bg-slate-50/40 dark:bg-slate-900/40' : ''"
      >
        <div class="flex min-w-0 items-start gap-3.5">
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl transition text-xs font-bold"
            :class="d.type === 'I_OWE' ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 ring-1 ring-amber-500/20' : 'bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-400 ring-1 ring-teal-500/20'"
          >
            {{ d.person.slice(0, 2) }}
          </div>
          <div class="min-w-0">
            <div class="flex min-w-0 flex-wrap items-center gap-2">
              <p class="break-words text-sm font-bold text-slate-900 dark:text-white">{{ d.person }}</p>

              <!-- Status & Settlement Badges -->
              <template v-if="d.status === 'paid'">
                <span
                  v-if="d.isCash"
                  class="inline-flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50"
                >
                  <Icon name="lucide:wallet" class="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  تسویه نقدی
                </span>
                <span
                  v-else-if="d.bankAccount"
                  class="inline-flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/50"
                >
                  <Icon :name="d.bankAccount.icon || 'lucide:landmark'" class="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                  تسویه: {{ d.bankAccount.name }}
                </span>
                <span
                  v-else
                  class="rounded-md bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300"
                >تسویه شده</span>
              </template>

              <span
                v-else
                class="rounded-md px-2 py-0.5 text-[11px] font-bold"
                :class="d.type === 'I_OWE' ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300' : 'bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300'"
              >{{ d.type === 'I_OWE' ? 'بدهی' : 'طلب' }}</span>
            </div>

            <div class="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-slate-400 dark:text-slate-400 font-medium">
              <span class="inline-flex items-center gap-1">
                <span class="font-semibold text-slate-700 dark:text-slate-300">{{ getPersianDayName(d.date) }}،</span>
                <span>سررسید: {{ toJalali(d.date) }}</span>
              </span>
              <template v-if="d.status === 'paid' && d.paymentDate">
                <span>•</span>
                <span class="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <span>{{ getPersianDayName(d.paymentDate) }}،</span>
                  <span>پرداخت: {{ toJalali(d.paymentDate) }}</span>
                </span>
              </template>
            </div>

            <p v-if="d.description" class="mt-1 break-words text-xs leading-5 text-slate-500 dark:text-slate-400">{{ d.description }}</p>
          </div>
        </div>
        <div class="flex flex-col items-end gap-2">
          <p class="money whitespace-nowrap text-sm sm:text-base font-extrabold" :class="d.type === 'I_OWE' ? 'text-amber-700 dark:text-amber-400' : 'text-teal-700 dark:text-teal-400'">
            {{ formatCurrency(d.amount) }}
          </p>
          <div class="flex items-center gap-1">
            <!-- Settle / Pay Button (for pending debts) -->
            <button
              v-if="d.status === 'pending'"
              @click="openSettle(d)"
              class="icon-button h-9 w-9 text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 hover:text-emerald-700 dark:hover:text-emerald-300 transition"
              :title="d.type === 'I_OWE' ? 'ثبت پرداخت بدهی' : 'ثبت وصول طلب'"
            >
              <Icon name="lucide:check" class="w-4 h-4" />
            </button>

            <!-- Revert / Undo Button (for paid debts) -->
            <button
              v-if="d.status === 'paid'"
              @click="revertPaid(d)"
              class="icon-button h-9 w-9 text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 hover:text-amber-700 dark:hover:text-amber-300 transition"
              title="بازگردانی به وضعیت در انتظار (حذف تراکنش)"
            >
              <Icon name="lucide:rotate-ccw" class="w-4 h-4" />
            </button>

            <!-- Edit Button -->
            <button @click="editDebt = d" class="icon-button h-9 w-9 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" title="ویرایش">
              <Icon name="lucide:pencil" class="w-4 h-4" />
            </button>

            <!-- Delete Button -->
            <button @click="deleteDebt(d)" class="icon-button h-9 w-9 text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400" title="حذف">
              <Icon name="lucide:trash-2" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="empty-state">
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
        <Icon name="lucide:hand-coins" class="w-7 h-7" />
      </div>
      <h3 class="font-bold text-slate-800 dark:text-slate-200">بدهی یا طلبی ثبت نشده</h3>
      <p class="mt-1 text-xs text-slate-400">تعهدات و قرض‌های خود با دیگران را اینجا بنویس.</p>
      <button v-if="!filterType && !filterStatus && !searchQuery" @click="showCreateModal = true" class="primary-button mt-5">
        <Icon name="lucide:plus" class="w-4 h-4" />
        ثبت اولین تعهد
      </button>
    </div>

    <DebtModal v-if="showCreateModal" @close="showCreateModal = false" @created="handleCreated" />
    <DebtEditModal v-if="editDebt" :debt="editDebt" @close="editDebt = null" @updated="handleUpdated" />
    <DebtPayModal v-if="settleDebt" :debt="settleDebt" @close="settleDebt = null" @paid="handlePaid" />
  </div>
</template>
