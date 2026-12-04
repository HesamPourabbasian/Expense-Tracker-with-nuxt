<script setup lang="ts">
import type { BankAccountWithBalance, CashTransaction, Debt } from '~/types'
import { calculateCashBalance } from '#shared/utils/balance'
import { DEBT_EPSILON, getDebtRemainingAmount } from '#shared/utils/debt'
import moment from 'jalali-moment'

const props = defineProps<{
  debt: Debt
}>()

const emit = defineEmits<{
  close: []
  paid: [payload: { isFull: boolean; amount: number; remainingAfter: number }]
}>()

const { formatCurrency, formatToman } = useFormat()

onKeyStroke('Escape', () => emit('close'))

const { data: accounts } = await useFetch<BankAccountWithBalance[]>('/api/accounts')
const { data: cashTransactions } = await useFetch<CashTransaction[]>('/api/cash/transactions')

const cashBalance = computed(() => {
  if (!cashTransactions.value) return 0
  return calculateCashBalance(cashTransactions.value)
})

const remainingAmount = computed(() => getDebtRemainingAmount(props.debt))
const hasPreviousPayments = computed(() => (props.debt.paidAmount || 0) > DEBT_EPSILON)

const paymentMethod = ref<'bank' | 'cash' | 'none'>('bank')
const selectedBankAccountId = ref<number | null>(null)
const amountInputRef = ref<HTMLInputElement | null>(null)

watchEffect(() => {
  if (accounts.value && accounts.value.length > 0 && selectedBankAccountId.value === null) {
    selectedBankAccountId.value = accounts.value[0]?.id ?? null
  } else if ((!accounts.value || accounts.value.length === 0) && paymentMethod.value === 'bank') {
    paymentMethod.value = 'cash'
  }
})

const form = reactive({
  amount: remainingAmount.value as number | undefined,
  date: moment().format('jYYYY/jMM/jDD'),
  note: ''
})

const settlementMode = computed<'full' | 'partial'>(() => {
  if (typeof form.amount === 'number' && Math.abs(form.amount - remainingAmount.value) <= DEBT_EPSILON) {
    return 'full'
  }
  return 'partial'
})

const isAmountValid = computed(() => {
  return typeof form.amount === 'number' &&
    Number.isFinite(form.amount) &&
    form.amount > 0 &&
    form.amount <= remainingAmount.value + DEBT_EPSILON
})

const isExceedingRemaining = computed(() => {
  return typeof form.amount === 'number' &&
    Number.isFinite(form.amount) &&
    form.amount > remainingAmount.value + DEBT_EPSILON
})

const remainingAfterPayment = computed(() => {
  if (typeof form.amount !== 'number' || !Number.isFinite(form.amount) || form.amount <= 0) {
    return remainingAmount.value
  }
  const diff = remainingAmount.value - form.amount
  return diff <= DEBT_EPSILON ? 0 : diff
})

const isPartialPayment = computed(() => {
  return isAmountValid.value && remainingAfterPayment.value > DEBT_EPSILON
})

function selectFullMode() {
  form.amount = remainingAmount.value
}

function selectPartialMode() {
  if (typeof form.amount === 'number' && Math.abs(form.amount - remainingAmount.value) <= DEBT_EPSILON) {
    form.amount = undefined
  }
  nextTick(() => {
    amountInputRef.value?.focus()
  })
}

function applyRatio(ratio: number) {
  if (ratio >= 1) {
    form.amount = remainingAmount.value
    return
  }
  const val = Math.max(1, Math.round(remainingAmount.value * ratio))
  form.amount = Math.min(remainingAmount.value, val)
}

const selectedBankAccount = computed(() => {
  if (paymentMethod.value !== 'bank') return null
  return accounts.value?.find(a => a.id === selectedBankAccountId.value) || null
})

const error = ref('')
const loading = ref(false)

async function handleSubmit() {
  error.value = ''

  if (typeof form.amount !== 'number' || !Number.isFinite(form.amount) || form.amount <= 0) {
    error.value = 'لطفاً مبلغ پرداختی را به درستی وارد کنید'
    return
  }

  if (form.amount > remainingAmount.value + DEBT_EPSILON) {
    error.value = `مبلغ واردشده نمی‌تواند بیشتر از مبلغ باقی‌مانده (${formatCurrency(remainingAmount.value)}) باشد`
    return
  }

  if (paymentMethod.value === 'bank' && !selectedBankAccountId.value) {
    error.value = 'لطفاً یک حساب بانکی انتخاب کنید'
    return
  }

  if (!form.date) {
    error.value = 'لطفاً تاریخ را وارد کنید'
    return
  }

  const gregorianDate = moment(form.date, 'jYYYY/jMM/jDD').toDate()
  if (isNaN(gregorianDate.getTime())) {
    error.value = 'تاریخ وارد شده معتبر نیست'
    return
  }

  const submittedAmount = Math.min(form.amount, remainingAmount.value)
  const after = Math.max(0, remainingAmount.value - submittedAmount)
  const isFull = after <= DEBT_EPSILON

  loading.value = true
  try {
    await $fetch(`/api/debts/${props.debt.id}/payments`, {
      method: 'POST',
      body: {
        amount: submittedAmount,
        paymentMethod: paymentMethod.value,
        bankAccountId: paymentMethod.value === 'bank' ? selectedBankAccountId.value : null,
        paymentDate: gregorianDate.toISOString(),
        note: form.note.trim() || null
      }
    })
    emit('paid', { isFull, amount: submittedAmount, remainingAfter: isFull ? 0 : after })
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ثبت پرداخت'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="modal-panel max-w-lg">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-3">
          <div
            class="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1"
            :class="debt.type === 'I_OWE' ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 ring-amber-500/20' : 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 ring-teal-500/20'"
          >
            <Icon :name="debt.type === 'I_OWE' ? 'lucide:arrow-up-right' : 'lucide:arrow-down-left'" class="w-5 h-5" />
          </div>
          <div>
            <h2 class="text-base font-extrabold text-slate-900 dark:text-white">
              {{ debt.type === 'I_OWE' ? 'ثبت پرداخت بدهی' : 'ثبت دریافت طلب' }}
            </h2>
            <p class="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
              {{ debt.type === 'I_OWE' ? `بدهی به ${debt.person}` : `طلب از ${debt.person}` }}
            </p>
          </div>
        </div>
        <button @click="emit('close')" class="icon-button h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="بستن پنجره">
          <Icon name="lucide:x" class="w-4 h-4" />
        </button>
      </div>

      <!-- Debt Balance Breakdown -->
      <div class="mb-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 p-3 text-xs space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="text-slate-500 dark:text-slate-400 font-medium">مبلغ کل تعهد:</span>
          <bdi class="money font-bold text-slate-800 dark:text-slate-200">{{ formatCurrency(debt.amount) }}</bdi>
        </div>
        <div v-if="hasPreviousPayments" class="flex items-center justify-between">
          <span class="text-slate-500 dark:text-slate-400 font-medium">پرداخت / وصول شده تاکنون:</span>
          <bdi class="money font-bold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(debt.paidAmount) }}</bdi>
        </div>
        <div class="flex items-center justify-between pt-1 border-t border-slate-200/80 dark:border-slate-800">
          <span class="font-bold text-slate-700 dark:text-slate-300">مبلغ باقی‌مانده قابل تسویه:</span>
          <span class="text-left">
            <bdi class="money font-extrabold text-sm" :class="debt.type === 'I_OWE' ? 'text-amber-700 dark:text-amber-400' : 'text-teal-700 dark:text-teal-400'">
              {{ formatCurrency(remainingAmount) }}
            </bdi>
            <span class="block text-[10px] font-semibold text-slate-400">({{ formatToman(remainingAmount) }})</span>
          </span>
        </div>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="error" class="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl px-4 py-3">
          {{ error }}
        </div>

        <!-- Full vs Partial Mode Toggle -->
        <div>
          <div class="grid grid-cols-2 p-1 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800 mb-3">
            <button
              type="button"
              @click="selectPartialMode"
              class="py-2 text-xs font-bold rounded-lg transition-all"
              :class="settlementMode === 'partial' ? 'bg-[#2c5d9b] text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >
              پرداخت / کسر جزئی
            </button>
            <button
              type="button"
              @click="selectFullMode"
              class="py-2 text-xs font-bold rounded-lg transition-all"
              :class="settlementMode === 'full' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >
              تسویه کامل باقی‌مانده
            </button>
          </div>

          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {{ debt.type === 'I_OWE' ? 'چقدر پرداخت شده است؟ (ریال)' : 'چقدر دریافت / پرداخت شده است؟ (ریال)' }}
            </label>
            <span v-if="isAmountValid" class="money text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {{ formatCurrency(form.amount!) }}
            </span>
          </div>

          <input
            ref="amountInputRef"
            v-model.number="form.amount"
            type="number"
            min="1"
            :max="remainingAmount"
            step="any"
            class="form-control font-bold text-base"
            :class="isExceedingRemaining ? 'border-rose-500 focus:border-rose-500' : ''"
            placeholder="مبلغ به ریال (مثلاً برای ۵ میلیون تومان: 50000000)"
          />
          <RialTomanHint :amount="form.amount" />

          <!-- Quick Ratio Chips -->
          <div class="mt-2 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              @click="applyRatio(0.25)"
              class="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-[#2c5d9b] hover:text-[#2c5d9b] dark:hover:text-primary-400 transition"
            >
              ۲۵٪
            </button>
            <button
              type="button"
              @click="applyRatio(0.5)"
              class="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-[#2c5d9b] hover:text-[#2c5d9b] dark:hover:text-primary-400 transition"
            >
              ۵۰٪ (نصف)
            </button>
            <button
              type="button"
              @click="applyRatio(0.75)"
              class="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:border-[#2c5d9b] hover:text-[#2c5d9b] dark:hover:text-primary-400 transition"
            >
              ۷۵٪
            </button>
            <button
              type="button"
              @click="applyRatio(1)"
              class="rounded-md border border-emerald-200 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/40 px-2.5 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition"
            >
              کل باقی‌مانده
            </button>
          </div>

          <!-- Remaining Balance After This Payment Preview -->
          <div
            v-if="isExceedingRemaining"
            class="mt-2 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300"
          >
            مبلغ واردشده از باقی‌مانده تعهد (<bdi class="money">{{ formatCurrency(remainingAmount) }}</bdi>) بیشتر است.
          </div>
          <div
            v-else-if="isPartialPayment"
            class="mt-2 flex items-center justify-between rounded-lg bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 px-3 py-2 text-xs"
          >
            <span class="font-bold text-sky-900 dark:text-sky-300">باقی‌مانده پس از کسر این مبلغ:</span>
            <span class="text-left">
              <bdi class="money font-extrabold text-sky-800 dark:text-sky-200">{{ formatCurrency(remainingAfterPayment) }}</bdi>
              <span class="block text-[10px] font-semibold text-sky-700/80 dark:text-sky-400/80">({{ formatToman(remainingAfterPayment) }})</span>
            </span>
          </div>
          <div
            v-else-if="isAmountValid"
            class="mt-2 rounded-lg bg-emerald-50/80 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 px-3 py-2 text-xs font-bold text-emerald-800 dark:text-emerald-300"
          >
            با ثبت این مبلغ، پرونده این بدهی/طلب به صورت کامل تسویه می‌شود.
          </div>
        </div>

        <!-- Account Selection Options -->
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
            {{ debt.type === 'I_OWE' ? 'منبع پرداخت وجه' : 'حساب مقصد دریافت وجه' }}
          </label>

          <div class="space-y-2">
            <!-- Cash Option -->
            <button
              type="button"
              @click="paymentMethod = 'cash'"
              class="w-full flex items-center justify-between p-3 rounded-xl border text-right transition"
              :class="paymentMethod === 'cash' ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/60'"
            >
              <div class="flex items-center gap-3">
                <div
                  class="flex h-9 w-9 items-center justify-center rounded-xl transition"
                  :class="paymentMethod === 'cash' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
                >
                  <Icon name="lucide:wallet" class="w-4 h-4" />
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">کیف پول نقدی (پول نقد)</p>
                    <span v-if="paymentMethod === 'cash'" class="rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">انتخاب‌شده</span>
                  </div>
                  <p class="text-[11px] text-slate-400 font-medium mt-0.5">
                    موجودی فعلی نقد: <bdi class="money font-semibold text-slate-600 dark:text-slate-300">{{ formatCurrency(cashBalance) }}</bdi>
                  </p>
                </div>
              </div>
              <div
                class="flex h-5 w-5 items-center justify-center rounded-full border"
                :class="paymentMethod === 'cash' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'"
              >
                <Icon v-if="paymentMethod === 'cash'" name="lucide:check" class="w-3 h-3 stroke-[3]" />
              </div>
            </button>

            <!-- Bank Accounts List -->
            <div v-if="accounts && accounts.length > 0" class="space-y-2">
              <button
                v-for="acc in accounts"
                :key="acc.id"
                type="button"
                @click="paymentMethod = 'bank'; selectedBankAccountId = acc.id"
                class="w-full flex items-center justify-between p-3 rounded-xl border text-right transition"
                :class="paymentMethod === 'bank' && selectedBankAccountId === acc.id ? 'border-emerald-600 bg-emerald-50/50 dark:bg-emerald-950/40 ring-2 ring-emerald-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/60'"
              >
                <div class="flex items-center gap-3">
                  <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-xs p-1.5">
                    <Icon :name="acc.icon || 'bank:general'" class="w-5 h-5 object-contain" />
                  </div>
                  <div>
                    <div class="flex items-center gap-2">
                      <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{{ acc.name }}</p>
                      <span v-if="paymentMethod === 'bank' && selectedBankAccountId === acc.id" class="rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:text-emerald-300">انتخاب‌شده</span>
                    </div>
                    <p class="text-[11px] text-slate-400 font-medium mt-0.5">
                      موجودی حساب: <bdi class="money font-semibold text-slate-600 dark:text-slate-300">{{ formatCurrency(acc.balance || 0) }}</bdi>
                    </p>
                  </div>
                </div>
                <div
                  class="flex h-5 w-5 items-center justify-center rounded-full border"
                  :class="paymentMethod === 'bank' && selectedBankAccountId === acc.id ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'"
                >
                  <Icon v-if="paymentMethod === 'bank' && selectedBankAccountId === acc.id" name="lucide:check" class="w-3 h-3 stroke-[3]" />
                </div>
              </button>
            </div>

            <!-- No Account Impact Option -->
            <button
              type="button"
              @click="paymentMethod = 'none'"
              class="w-full flex items-center justify-between p-3 rounded-xl border text-right transition"
              :class="paymentMethod === 'none' ? 'border-slate-600 bg-slate-100/70 dark:bg-slate-800/80 ring-2 ring-slate-400/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50/60 dark:hover:bg-slate-800/60'"
            >
              <div class="flex items-center gap-3">
                <div
                  class="flex h-9 w-9 items-center justify-center rounded-xl transition"
                  :class="paymentMethod === 'none' ? 'bg-slate-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
                >
                  <Icon name="lucide:minus-circle" class="w-4 h-4" />
                </div>
                <div>
                  <div class="flex items-center gap-2">
                    <p class="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">فقط کسر از تعهد (بدون تراکنش حساب)</p>
                    <span v-if="paymentMethod === 'none'" class="rounded-full bg-slate-200 dark:bg-slate-700 px-2 py-0.5 text-[10px] font-bold text-slate-800 dark:text-slate-200">انتخاب‌شده</span>
                  </div>
                  <p class="text-[11px] text-slate-400 font-medium mt-0.5">
                    تغییری در موجودی حساب بانکی یا کیف پول نقدی ایجاد نمی‌شود
                  </p>
                </div>
              </div>
              <div
                class="flex h-5 w-5 items-center justify-center rounded-full border"
                :class="paymentMethod === 'none' ? 'border-slate-700 bg-slate-700 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'"
              >
                <Icon v-if="paymentMethod === 'none'" name="lucide:check" class="w-3 h-3 stroke-[3]" />
              </div>
            </button>
          </div>
        </div>

        <!-- Date & Note Inputs -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              {{ debt.type === 'I_OWE' ? 'تاریخ پرداخت (شمسی)' : 'تاریخ دریافت (شمسی)' }}
            </label>
            <input
              v-model="form.date"
              type="text"
              class="form-control text-left font-mono"
              dir="ltr"
              placeholder="1405/06/08"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">یادداشت این پرداخت (اختیاری)</label>
            <input
              v-model="form.note"
              type="text"
              class="form-control"
              placeholder="مثلاً: قسط اول / پرداخت نقدی"
              spellcheck="false"
              autocomplete="off"
            />
          </div>
        </div>

        <!-- Impact Information Notice -->
        <div
          v-if="isAmountValid"
          class="rounded-xl p-3 text-xs font-medium border"
          :class="debt.type === 'I_OWE' ? 'bg-amber-50/70 dark:bg-amber-950/40 border-amber-200/80 dark:border-amber-800/60 text-amber-900 dark:text-amber-300' : 'bg-teal-50/70 dark:bg-teal-950/40 border-teal-200/80 dark:border-teal-800/60 text-teal-900 dark:text-teal-300'"
        >
          <p class="flex items-center gap-1.5 font-bold mb-1">
            <Icon name="lucide:info" class="w-4 h-4" />
            خلاصه عملیات:
          </p>
          <template v-if="paymentMethod === 'none'">
            مبلغ <bdi class="money font-bold">{{ formatCurrency(form.amount!) }}</bdi> از این {{ debt.type === 'I_OWE' ? 'بدهی' : 'طلب' }} کسر می‌شود و تراکنش بانکی یا نقدی ثبت نخواهد شد.
          </template>
          <template v-else-if="debt.type === 'I_OWE'">
            <span v-if="paymentMethod === 'bank' && selectedBankAccount">
              مبلغ <bdi class="money font-bold">{{ formatCurrency(form.amount!) }}</bdi> از موجودی حساب «{{ selectedBankAccount.name }}» کسر و از بدهی شما کم می‌شود.
            </span>
            <span v-else>
              مبلغ <bdi class="money font-bold">{{ formatCurrency(form.amount!) }}</bdi> از موجودی کیف پول نقدی کسر و از بدهی شما کم می‌شود.
            </span>
          </template>
          <template v-else>
            <span v-if="paymentMethod === 'bank' && selectedBankAccount">
              مبلغ <bdi class="money font-bold">{{ formatCurrency(form.amount!) }}</bdi> به موجودی حساب «{{ selectedBankAccount.name }}» افزوده و از طلب شما کم می‌شود.
            </span>
            <span v-else>
              مبلغ <bdi class="money font-bold">{{ formatCurrency(form.amount!) }}</bdi> به موجودی کیف پول نقدی افزوده و از طلب شما کم می‌شود.
            </span>
          </template>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-2.5 pt-2">
          <button
            type="button"
            @click="emit('close')"
            class="secondary-button w-1/3"
          >
            انصراف
          </button>
          <button
            type="submit"
            :disabled="loading || !isAmountValid"
            class="primary-button flex-1 disabled:opacity-50"
            :class="debt.type === 'I_OWE' ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20' : 'bg-teal-600 hover:bg-teal-700 shadow-teal-600/20'"
          >
            <Icon v-if="!loading" name="lucide:check" class="w-4 h-4" />
            <span v-if="loading">در حال ثبت...</span>
            <span v-else-if="isPartialPayment">
              {{ debt.type === 'I_OWE' ? 'ثبت پرداخت جزئی' : 'ثبت دریافت جزئی' }}
            </span>
            <span v-else>
              {{ debt.type === 'I_OWE' ? 'تسویه کامل بدهی' : 'تسویه کامل طلب' }}
            </span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
