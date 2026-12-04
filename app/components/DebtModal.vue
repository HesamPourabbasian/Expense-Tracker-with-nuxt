<script setup lang="ts">
import type { BankAccountWithBalance, CashTransaction } from '~/types'
import { calculateCashBalance } from '#shared/utils/balance'
import { DEBT_EPSILON } from '#shared/utils/debt'
import moment from 'jalali-moment'

const emit = defineEmits(['close', 'created'])
const { formatCurrency, formatToman } = useFormat()

onKeyStroke('Escape', () => emit('close'))

const { data: accounts } = await useFetch<BankAccountWithBalance[]>('/api/accounts')
const { data: cashTransactions } = await useFetch<CashTransaction[]>('/api/cash/transactions')

const cashBalance = computed(() => {
  if (!cashTransactions.value) return 0
  return calculateCashBalance(cashTransactions.value)
})

const settlementState = ref<'pending' | 'partial' | 'paid'>('pending')
const paymentMethod = ref<'bank' | 'cash' | 'none'>('bank')
const selectedBankAccountId = ref<number | null>(null)

watchEffect(() => {
  if (accounts.value && accounts.value.length > 0 && selectedBankAccountId.value === null) {
    selectedBankAccountId.value = accounts.value[0]?.id ?? null
  } else if ((!accounts.value || accounts.value.length === 0) && paymentMethod.value === 'bank') {
    paymentMethod.value = 'cash'
  }
})

const form = reactive({
  person: '',
  amount: 0,
  initialPaidAmount: undefined as number | undefined,
  type: 'I_OWE' as 'I_OWE' | 'OWED_TO_ME',
  description: '',
  date: moment().format('jYYYY/jMM/jDD'),
  paymentDate: moment().format('jYYYY/jMM/jDD')
})

const remainingAfterInitial = computed(() => {
  if (settlementState.value !== 'partial') return form.amount || 0
  const paid = typeof form.initialPaidAmount === 'number' && Number.isFinite(form.initialPaidAmount)
    ? form.initialPaidAmount
    : 0
  return Math.max(0, (form.amount || 0) - paid)
})

const error = ref('')
const loading = ref(false)

async function handleSubmit() {
  error.value = ''

  if (!form.person) {
    error.value = 'نام طرف حساب را وارد کنید'
    return
  }
  if (!form.amount || form.amount <= 0) {
    error.value = 'مبلغ را وارد کنید'
    return
  }

  if (settlementState.value === 'partial') {
    if (typeof form.initialPaidAmount !== 'number' || !Number.isFinite(form.initialPaidAmount) || form.initialPaidAmount <= 0) {
      error.value = 'لطفاً مبلغی که تاکنون پرداخت/دریافت شده را وارد کنید'
      return
    }
    if (form.initialPaidAmount > form.amount + DEBT_EPSILON) {
      error.value = 'مبلغ پرداخت‌شده نمی‌تواند بیشتر از مبلغ کل تعهد باشد'
      return
    }
  }

  if (settlementState.value !== 'pending' && paymentMethod.value === 'bank' && !selectedBankAccountId.value) {
    error.value = 'لطفاً حساب بانکی را انتخاب کنید'
    return
  }

  const gregorianDate = moment(form.date, 'jYYYY/jMM/jDD').toDate()
  if (isNaN(gregorianDate.getTime())) {
    error.value = 'تاریخ سررسید نامعتبر است'
    return
  }

  const gregorianPaymentDate = settlementState.value !== 'pending' && form.paymentDate
    ? moment(form.paymentDate, 'jYYYY/jMM/jDD').toDate()
    : gregorianDate

  if (isNaN(gregorianPaymentDate.getTime())) {
    error.value = 'تاریخ پرداخت نامعتبر است'
    return
  }

  loading.value = true
  try {
    await $fetch('/api/debts', {
      method: 'POST',
      body: {
        person: form.person,
        amount: form.amount,
        type: form.type,
        description: form.description || null,
        date: gregorianDate.toISOString(),
        status: settlementState.value,
        initialPaidAmount: settlementState.value === 'partial' ? form.initialPaidAmount : undefined,
        paymentMethod: settlementState.value !== 'pending' ? paymentMethod.value : undefined,
        bankAccountId: settlementState.value !== 'pending' && paymentMethod.value === 'bank' ? selectedBankAccountId.value : null,
        paymentDate: settlementState.value !== 'pending' ? gregorianPaymentDate.toISOString() : null
      }
    })
    emit('created')
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ایجاد بدهی'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="modal-panel max-w-lg">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-base font-extrabold text-slate-900 dark:text-white">ثبت تعهد جدید</h2>
        <button @click="emit('close')" class="icon-button h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="بستن پنجره">
          <Icon name="lucide:x" class="w-4 h-4" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="error" class="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl px-4 py-3">
          {{ error }}
        </div>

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
            placeholder="مثال: علی رضایی"
            spellcheck="false"
            autocomplete="off"
          />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">مبلغ کل (ریال)</label>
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

        <!-- Settlement Status Options -->
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
          <label class="block text-xs font-bold text-slate-800 dark:text-slate-200">
            وضعیت پرداخت / دریافت اولیه
          </label>
          <div class="grid grid-cols-3 p-1 gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
            <button
              type="button"
              @click="settlementState = 'pending'"
              class="py-2 px-1 text-[11px] font-bold rounded-lg transition-all"
              :class="settlementState === 'pending' ? 'bg-amber-500 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >
              در انتظار
            </button>
            <button
              type="button"
              @click="settlementState = 'partial'"
              class="py-2 px-1 text-[11px] font-bold rounded-lg transition-all"
              :class="settlementState === 'partial' ? 'bg-[#2c5d9b] text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >
              بخشی پرداخت شده
            </button>
            <button
              type="button"
              @click="settlementState = 'paid'"
              class="py-2 px-1 text-[11px] font-bold rounded-lg transition-all"
              :class="settlementState === 'paid' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
            >
              تسویه کامل
            </button>
          </div>

          <!-- Partial Payment Amount Input -->
          <div v-if="settlementState === 'partial'" class="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div class="flex items-center justify-between">
              <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
                {{ form.type === 'I_OWE' ? 'چقدر از آن پرداخت شده است؟ (ریال)' : 'چقدر از آن به شما پرداخت شده است؟ (ریال)' }}
              </label>
            </div>
            <input
              v-model.number="form.initialPaidAmount"
              type="number"
              min="1"
              :max="form.amount || undefined"
              step="any"
              class="form-control font-bold"
              placeholder="مبلغ پرداخت‌شده تاکنون به ریال"
            />
            <RialTomanHint :amount="form.initialPaidAmount" />
            <div
              v-if="form.amount > 0 && typeof form.initialPaidAmount === 'number' && form.initialPaidAmount > 0 && form.initialPaidAmount <= form.amount"
              class="flex items-center justify-between rounded-lg bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 px-3 py-2 text-xs"
            >
              <span class="font-bold text-sky-900 dark:text-sky-300">مبلغ باقی‌مانده:</span>
              <span class="text-left">
                <bdi class="money font-extrabold text-sky-800 dark:text-sky-200">{{ formatCurrency(remainingAfterInitial) }}</bdi>
                <span class="block text-[10px] font-semibold text-sky-700/80 dark:text-sky-400/80">({{ formatToman(remainingAfterInitial) }})</span>
              </span>
            </div>
          </div>

          <!-- Account selector if paid or partially paid -->
          <div v-if="settlementState !== 'pending'" class="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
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

              <!-- Bank Accounts List -->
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
                    <div class="flex h-9 w-9 items-center justify-center rounded-lg" :class="paymentMethod === 'bank' && selectedBankAccountId === acc.id ? 'bg-emerald-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'">
                      <Icon :name="acc.icon || 'lucide:landmark'" class="w-4 h-4" />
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
                    <p class="text-xs font-bold text-slate-900 dark:text-white">فقط ثبت کسر مبلغ (بدون تراکنش حساب)</p>
                    <p class="text-[11px] text-slate-400 font-medium mt-0.5">تغییری در موجودی حساب بانکی یا کیف پول ایجاد نمی‌شود</p>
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
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">توضیحات تکمیلی</label>
          <textarea
            v-model="form.description"
            rows="2"
            class="form-control resize-none text-sm"
            placeholder="جزئیات و یادداشت این بدهی یا طلب..."
            spellcheck="false"
          ></textarea>
        </div>

        <button
          type="submit"
          :disabled="loading"
          class="primary-button w-full mt-2"
        >
          <span v-if="loading">در حال ذخیره...</span>
          <span v-else>ذخیره تعهد</span>
        </button>
      </form>
    </div>
  </div>
</template>
