<script setup lang="ts">
import type { BankAccountWithBalance, CashTransaction, Debt } from '~/types'
import { calculateCashBalance } from '#shared/utils/balance'
import { DEBT_EPSILON, getDebtRemainingAmount } from '#shared/utils/debt'
import moment from 'jalali-moment'

const props = defineProps<{ debt: Debt }>()
const emit = defineEmits(['close', 'updated'])
const { formatCurrency, formatToman } = useFormat()

onKeyStroke('Escape', () => emit('close'))

const { data: accounts } = await useFetch<BankAccountWithBalance[]>('/api/accounts')
const { data: cashTransactions } = await useFetch<CashTransaction[]>('/api/cash/transactions')

const cashBalance = computed(() => {
  if (!cashTransactions.value) return 0
  return calculateCashBalance(cashTransactions.value)
})

const singlePayment = props.debt.payments?.length === 1 ? props.debt.payments[0] : null
const initialPaymentMethod: 'bank' | 'cash' | 'none' = props.debt.isCash || singlePayment?.isCash
  ? 'cash'
  : (props.debt.bankAccountId || singlePayment?.bankAccountId
      ? 'bank'
      : (props.debt.status === 'paid' && singlePayment ? 'none' : 'bank'))
const paymentMethod = ref<'bank' | 'cash' | 'none'>(initialPaymentMethod)
const selectedBankAccountId = ref<number | null>(props.debt.bankAccountId || singlePayment?.bankAccountId || null)

const hasMultiplePayments = computed(() => (props.debt.payments?.length || 0) > 1)
const hasPartialPayments = computed(() => (props.debt.paidAmount || 0) > DEBT_EPSILON)
const currentRemaining = computed(() => getDebtRemainingAmount(props.debt))

watchEffect(() => {
  if (paymentMethod.value === 'bank' && !selectedBankAccountId.value && accounts.value && accounts.value.length > 0) {
    selectedBankAccountId.value = accounts.value[0]?.id ?? null
  }
})

const initialPaymentDate = props.debt.paymentDate
  ? moment(props.debt.paymentDate).format('jYYYY/jMM/jDD')
  : moment(props.debt.date).format('jYYYY/jMM/jDD')

const form = reactive({
  person: props.debt.person,
  amount: props.debt.amount,
  type: props.debt.type as 'I_OWE' | 'OWED_TO_ME',
  description: props.debt.description || '',
  date: moment(props.debt.date).format('jYYYY/jMM/jDD'),
  paymentDate: initialPaymentDate,
  status: props.debt.status as 'pending' | 'paid'
})

const settlementMode = ref<'pending' | 'partial' | 'paid'>(props.debt.status)
const partialAmount = ref<number | undefined>(undefined)
const partialNote = ref('')

watch(settlementMode, (mode) => {
  form.status = mode === 'paid' ? 'paid' : 'pending'
  if (mode === 'partial' && !props.debt.paymentDate) {
    form.paymentDate = moment().format('jYYYY/jMM/jDD')
  }
})

const editableRemaining = computed(() => {
  return Math.max(0, (form.amount || 0) - (props.debt.paidAmount || 0))
})

const remainingAfterPartial = computed(() => {
  const paidNow = typeof partialAmount.value === 'number' && Number.isFinite(partialAmount.value)
    ? partialAmount.value
    : 0
  return Math.max(0, editableRemaining.value - paidNow)
})

const selectedBankAccount = computed(() => {
  if (paymentMethod.value !== 'bank') return null
  return accounts.value?.find(a => a.id === selectedBankAccountId.value) || null
})

const error = ref('')
const loading = ref(false)

async function handleSubmit() {
  if (!form.person) {
    error.value = 'نام شخص را وارد کنید'
    return
  }
  if (!form.amount || form.amount <= 0) {
    error.value = 'مبلغ را وارد کنید'
    return
  }

  const paidSoFar = props.debt.paidAmount || 0
  const isSinglePaidEdit = props.debt.status === 'paid' && form.status === 'paid' && !hasMultiplePayments.value
  if (!isSinglePaidEdit && form.amount < paidSoFar - DEBT_EPSILON) {
    error.value = `مبلغ کل نمی‌تواند کمتر از مبلغ پرداخت‌شده (${formatCurrency(paidSoFar)}) باشد`
    return
  }

  if ((form.status === 'paid' || settlementMode.value === 'partial') && !hasMultiplePayments.value && paymentMethod.value === 'bank' && !selectedBankAccountId.value) {
    error.value = 'لطفاً حساب بانکی را انتخاب کنید'
    return
  }

  if (settlementMode.value === 'partial') {
    if (typeof partialAmount.value !== 'number' || !Number.isFinite(partialAmount.value) || partialAmount.value <= 0) {
      error.value = 'لطفاً مبلغ پرداخت/دریافت جزئی را وارد کنید'
      return
    }
    if (partialAmount.value > editableRemaining.value + DEBT_EPSILON) {
      error.value = `مبلغ واردشده نمی‌تواند بیشتر از مبلغ باقی‌مانده (${formatCurrency(editableRemaining.value)}) باشد`
      return
    }
  }

  const gregorianDate = moment(form.date, 'jYYYY/jMM/jDD').toDate()
  if (isNaN(gregorianDate.getTime())) {
    error.value = 'تاریخ سررسید نامعتبر است'
    return
  }

  const gregorianPaymentDate = form.paymentDate ? moment(form.paymentDate, 'jYYYY/jMM/jDD').toDate() : gregorianDate
  if (isNaN(gregorianPaymentDate.getTime())) {
    error.value = 'تاریخ پرداخت نامعتبر است'
    return
  }

  const skipPaymentSync = form.status === 'paid' && hasMultiplePayments.value && props.debt.status === 'paid'

  loading.value = true
  try {
    if (settlementMode.value === 'partial') {
      await $fetch(`/api/debts/${props.debt.id}`, {
        method: 'PATCH',
        body: {
          person: form.person,
          amount: form.amount,
          type: form.type,
          description: form.description || null,
          date: gregorianDate.toISOString(),
          status: 'pending'
        }
      })

      await $fetch(`/api/debts/${props.debt.id}/payments`, {
        method: 'POST',
        body: {
          amount: Math.min(partialAmount.value!, editableRemaining.value),
          paymentMethod: paymentMethod.value,
          bankAccountId: paymentMethod.value === 'bank' ? selectedBankAccountId.value : null,
          paymentDate: gregorianPaymentDate.toISOString(),
          note: partialNote.value.trim() || null
        }
      })
    } else {
      await $fetch(`/api/debts/${props.debt.id}`, {
        method: 'PATCH',
        body: {
          person: form.person,
          amount: form.amount,
          type: form.type,
          description: form.description || null,
          date: gregorianDate.toISOString(),
          status: form.status,
          ...(skipPaymentSync
            ? {}
            : {
                paymentMethod: form.status === 'paid' ? paymentMethod.value : undefined,
                bankAccountId: form.status === 'paid' && paymentMethod.value === 'bank' ? selectedBankAccountId.value : null,
                paymentDate: form.status === 'paid' ? gregorianPaymentDate.toISOString() : null
              })
        }
      })
    }
    emit('updated')
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ویرایش بدهی'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="modal-panel max-w-lg">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-base font-extrabold text-slate-900 dark:text-white">ویرایش تعهد</h2>
        <button @click="emit('close')" class="icon-button h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="بستن پنجره">
          <Icon name="lucide:x" class="w-4 h-4" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="error" class="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl px-4 py-3">
          {{ error }}
        </div>

        <!-- Type Selector -->
        <div class="grid grid-cols-2 p-1 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800">
          <button
            type="button"
            @click="form.type = 'I_OWE'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'I_OWE' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >بدهی من</button>
          <button
            type="button"
            @click="form.type = 'OWED_TO_ME'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'OWED_TO_ME' ? 'bg-teal-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >طلب من</button>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">طرف حساب (نام شخص / شرکت)</label>
          <input
            v-model="form.person"
            type="text"
            class="form-control font-bold"
            placeholder="نام شخص"
            spellcheck="false"
            autocomplete="off"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">مبلغ (ریال)</label>
            <span v-if="form.amount > 0" class="money text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {{ formatCurrency(form.amount) }}
            </span>
          </div>
          <input
            v-model.number="form.amount"
            type="number"
            min="1"
            class="form-control font-bold text-base"
            placeholder="مبلغ به ریال"
          />
          <RialTomanHint :amount="form.amount" />
          <p v-if="hasPartialPayments && debt.status === 'pending'" class="mt-1.5 text-[11px] font-medium text-sky-700 dark:text-sky-300">
            تاکنون <bdi class="money font-bold">{{ formatCurrency(debt.paidAmount) }}</bdi> پرداخت/وصول شده است (باقی‌مانده فعلی: <bdi class="money font-bold">{{ formatCurrency(currentRemaining) }}</bdi>).
          </p>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">تاریخ سررسید / ثبت (شمسی)</label>
          <input
            v-model="form.date"
            type="text"
            class="form-control text-left font-mono"
            dir="ltr"
            placeholder="1405/05/10"
          />
        </div>

        <!-- Status Selector -->
        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">وضعیت تسویه</label>
          <div
            class="grid p-1 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800"
            :class="debt.status === 'pending' ? 'grid-cols-3' : 'grid-cols-2'"
          >
            <button
              type="button"
              @click="settlementMode = 'pending'"
              class="py-2 px-1 text-xs font-bold rounded-lg transition-all"
              :class="settlementMode === 'pending' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >در انتظار</button>
            <button
              v-if="debt.status === 'pending'"
              type="button"
              @click="settlementMode = 'partial'"
              class="py-2 px-1 text-xs font-bold rounded-lg transition-all"
              :class="settlementMode === 'partial' ? 'bg-[#2c5d9b] text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >پرداخت جزئی</button>
            <button
              type="button"
              @click="settlementMode = 'paid'"
              class="py-2 px-1 text-xs font-bold rounded-lg transition-all"
              :class="settlementMode === 'paid' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >تسویه کامل</button>
          </div>
        </div>

        <!-- Warning when changing from paid to pending -->
        <div
          v-if="debt.status === 'paid' && form.status === 'pending'"
          class="rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/80 p-3 text-xs text-amber-800 dark:text-amber-300 font-medium"
        >
          <p class="flex items-center gap-1.5 font-bold mb-0.5">
            <Icon name="lucide:alert-triangle" class="w-4 h-4 text-amber-600 dark:text-amber-400" />
            توجه: بازگردانی به وضعیت در انتظار
          </p>
          با ذخیره تغییرات، تراکنش مالی ثبت‌شده در حساب بانکی یا کیف پول نقدی حذف شده و موجودی مربوطه اصلاح می‌شود.
        </div>

        <!-- Multi-payment notice when already paid in installments -->
        <div
          v-if="form.status === 'paid' && hasMultiplePayments && debt.status === 'paid'"
          class="rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 p-3 text-xs text-emerald-800 dark:text-emerald-300 font-medium"
        >
          این تعهد در {{ debt.payments?.length }} مرحله پرداخت تسویه شده است. برای اصلاح یا حذف هر پرداخت، از تاریخچه پرداخت‌ها در صفحه بدهی‌ها استفاده کنید.
        </div>

        <!-- Payment Account Selector if status is paid OR partial mode -->
        <div v-else-if="form.status === 'paid' || settlementMode === 'partial'" class="space-y-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
          <div v-if="settlementMode === 'partial'" class="space-y-2 pb-3 border-b border-slate-200 dark:border-slate-800">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">
                {{ form.type === 'I_OWE' ? 'چقدر از بدهی پرداخت شده است؟ (ریال)' : 'چقدر از طلب به شما پرداخت شده است؟ (ریال)' }}
              </label>
              <span class="text-[11px] font-semibold text-slate-500">
                باقی‌مانده فعلی: <bdi class="money font-bold">{{ formatCurrency(editableRemaining) }}</bdi>
              </span>
            </div>
            <input
              v-model.number="partialAmount"
              type="number"
              min="1"
              :max="editableRemaining"
              step="any"
              class="form-control font-bold"
              placeholder="مثلاً برای ۵ میلیون تومان: 50000000"
            />
            <RialTomanHint :amount="partialAmount" />
            <div
              v-if="typeof partialAmount === 'number' && partialAmount > 0 && partialAmount <= editableRemaining"
              class="flex items-center justify-between rounded-lg bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 px-3 py-2 text-xs"
            >
              <span class="font-bold text-sky-900 dark:text-sky-300">باقی‌مانده پس از این کسر:</span>
              <span class="text-left">
                <bdi class="money font-extrabold text-sky-800 dark:text-sky-200">{{ formatCurrency(remainingAfterPartial) }}</bdi>
                <span class="block text-[10px] font-semibold text-sky-700/80 dark:text-sky-400/80">({{ formatToman(remainingAfterPartial) }})</span>
              </span>
            </div>
            <div>
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">یادداشت این پرداخت (اختیاری)</label>
              <input
                v-model="partialNote"
                type="text"
                class="form-control text-xs"
                placeholder="مثلاً: قسط اول / پرداخت ۵ میلیون"
              />
            </div>
          </div>

          <p v-else-if="debt.status === 'pending' && hasPartialPayments" class="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
            مبلغ باقی‌مانده (<bdi class="money">{{ formatCurrency(Math.max(0, form.amount - (debt.paidAmount || 0))) }}</bdi>) به عنوان تسویه نهایی ثبت خواهد شد:
          </p>
          <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">
            {{ form.type === 'I_OWE' ? 'این مبلغ را چطور پرداخت کردید؟' : 'این مبلغ را کجا دریافت کردید؟' }}
          </label>

          <div class="space-y-2">
            <!-- Cash Option -->
            <button
              type="button"
              @click="paymentMethod = 'cash'"
              class="w-full flex items-center justify-between p-3 rounded-xl border text-right transition"
              :class="paymentMethod === 'cash' ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
            >
              <div class="flex items-center gap-2.5">
                <div class="flex h-9 w-9 items-center justify-center rounded-lg" :class="paymentMethod === 'cash' ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'">
                  <Icon name="lucide:wallet" class="w-4 h-4" />
                </div>
                <div>
                  <p class="text-xs font-bold text-slate-900 dark:text-white">کیف پول نقدی (نقد)</p>
                  <p class="text-[11px] text-slate-400 font-medium mt-0.5">موجودی: {{ formatCurrency(cashBalance) }}</p>
                </div>
              </div>
              <div class="flex h-4 w-4 items-center justify-center rounded-full border" :class="paymentMethod === 'cash' ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'">
                <Icon v-if="paymentMethod === 'cash'" name="lucide:check" class="w-2.5 h-2.5 stroke-[3]" />
              </div>
            </button>

              <div v-if="accounts && accounts.length > 0" class="space-y-2">
                <button
                  v-for="acc in accounts"
                  :key="acc.id"
                  type="button"
                  @click="paymentMethod = 'bank'; selectedBankAccountId = acc.id"
                  class="w-full flex items-center justify-between p-3 rounded-xl border text-right transition"
                  :class="paymentMethod === 'bank' && selectedBankAccountId === acc.id ? 'border-emerald-600 bg-emerald-50/60 dark:bg-emerald-950/40 ring-1 ring-emerald-500/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
                >
                  <div class="flex items-center gap-2.5">
                    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-xs p-1">
                      <Icon :name="acc.icon || 'bank:general'" class="w-5 h-5 object-contain" />
                    </div>
                    <div>
                      <p class="text-xs font-bold text-slate-900 dark:text-white">{{ acc.name }}</p>
                      <p class="text-[11px] text-slate-400 font-medium mt-0.5">موجودی: {{ formatCurrency(acc.balance || 0) }}</p>
                    </div>
                  </div>
                  <div class="flex h-4 w-4 items-center justify-center rounded-full border" :class="paymentMethod === 'bank' && selectedBankAccountId === acc.id ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'">
                    <Icon v-if="paymentMethod === 'bank' && selectedBankAccountId === acc.id" name="lucide:check" class="w-2.5 h-2.5 stroke-[3]" />
                  </div>
                </button>
              </div>

              <!-- No Account Impact Option -->
              <button
                type="button"
                @click="paymentMethod = 'none'"
                class="w-full flex items-center justify-between p-3 rounded-xl border text-right transition"
                :class="paymentMethod === 'none' ? 'border-slate-600 bg-slate-100/70 dark:bg-slate-800/80 ring-1 ring-slate-400/20' : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'"
              >
                <div class="flex items-center gap-2.5">
                  <div class="flex h-9 w-9 items-center justify-center rounded-lg" :class="paymentMethod === 'none' ? 'bg-slate-700 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'">
                    <Icon name="lucide:minus-circle" class="w-4 h-4" />
                  </div>
                  <div>
                    <p class="text-xs font-bold text-slate-900 dark:text-white">بدون تراکنش حساب</p>
                    <p class="text-[11px] text-slate-400 font-medium mt-0.5">فقط تسویه تعهد بدون تغییر موجودی</p>
                  </div>
                </div>
                <div class="flex h-4 w-4 items-center justify-center rounded-full border" :class="paymentMethod === 'none' ? 'border-slate-700 bg-slate-700 text-white' : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'">
                  <Icon v-if="paymentMethod === 'none'" name="lucide:check" class="w-2.5 h-2.5 stroke-[3]" />
                </div>
              </button>
          </div>

          <!-- Payment Date -->
          <div class="pt-1">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              {{ form.type === 'I_OWE' ? 'تاریخ پرداخت (شمسی)' : 'تاریخ دریافت (شمسی)' }}
            </label>
            <input
              v-model="form.paymentDate"
              type="text"
              class="form-control text-left font-mono"
              dir="ltr"
              placeholder="1405/06/08"
            />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">توضیحات تکمیلی</label>
          <textarea
            v-model="form.description"
            rows="2"
            class="form-control resize-none text-sm"
            placeholder="جزئیات و یادداشت..."
            spellcheck="false"
          ></textarea>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="primary-button w-full mt-2"
        >
          <span v-if="loading">در حال ذخیره...</span>
          <span v-else>ذخیره تغییرات</span>
        </button>
      </form>
    </div>
  </div>
</template>

