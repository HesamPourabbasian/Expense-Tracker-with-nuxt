<script setup lang="ts">
import type { CashTransaction } from '~/types'
import moment from 'jalali-moment'

const props = defineProps<{ transaction: CashTransaction }>()
const emit = defineEmits(['close', 'updated'])
const { formatCurrency, getPersianDayName } = useFormat()
const { getCategoriesForFlow, fetchCategories } = useCategories()

onMounted(() => {
  fetchCategories()
})

onKeyStroke('Escape', () => emit('close'))

const isBalanceAdjustment = computed(() => props.transaction.type === 'balance')

const form = reactive({
  type: props.transaction.type as 'income' | 'expense' | 'balance',
  category: props.transaction.category || '',
  adjustmentSign: (props.transaction.amount < 0 ? 'sub' : 'add') as 'add' | 'sub',
  amount: Math.abs(props.transaction.amount),
  description: props.transaction.description || '',
  date: moment(props.transaction.date).format('jYYYY/jMM/jDD')
})

const availableCategories = computed(() =>
  form.type === 'balance' ? [] : getCategoriesForFlow(form.type)
)

const error = ref('')
const loading = ref(false)

const hasValidAmount = computed(() =>
  typeof form.amount === 'number' &&
  !Number.isNaN(form.amount) &&
  (isBalanceAdjustment.value ? form.amount >= 0 : form.amount > 0)
)

async function handleSubmit() {
  if (!hasValidAmount.value) {
    error.value = 'مبلغ را وارد کنید'
    return
  }

  const gregorianDate = moment(form.date, 'jYYYY/jMM/jDD').toDate()
  const finalAmount = isBalanceAdjustment.value
    ? (form.adjustmentSign === 'sub' ? -form.amount : form.amount)
    : form.amount

  loading.value = true
  try {
    await $fetch(`/api/cash/transactions/${props.transaction.id}`, {
      method: 'PATCH',
      body: {
        type: form.type,
        category: isBalanceAdjustment.value ? undefined : (form.category || null),
        amount: finalAmount,
        description: form.description || null,
        date: gregorianDate.toISOString()
      }
    })
    emit('updated')
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ویرایش تراکنش'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="modal-panel">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-base font-extrabold text-slate-900 dark:text-white">ویرایش تراکنش نقدی</h2>
        <button @click="emit('close')" class="icon-button h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="بستن پنجره">
          <Icon name="lucide:x" class="w-4 h-4" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="error" class="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl px-4 py-3">
          {{ error }}
        </div>

        <div v-if="isBalanceAdjustment" class="grid grid-cols-2 p-1 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800">
          <button
            type="button"
            @click="form.adjustmentSign = 'add'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.adjustmentSign === 'add' ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >افزایش موجودی (+)</button>
          <button
            type="button"
            @click="form.adjustmentSign = 'sub'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.adjustmentSign === 'sub' ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >کاهش موجودی (-)</button>
        </div>

        <div v-else class="grid grid-cols-2 p-1 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800">
          <button
            type="button"
            @click="form.type = 'income'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'income' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >درآمد نقدی (+)</button>
          <button
            type="button"
            @click="form.type = 'expense'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'expense' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >هزینه نقدی (-)</button>
        </div>

        <div v-if="!isBalanceAdjustment">
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">دسته‌بندی (اختیاری)</label>
          <select v-model="form.category" class="form-control text-xs font-bold">
            <option value="">بدون دسته‌بندی</option>
            <option v-for="cat in availableCategories" :key="cat.id" :value="cat.id">
              {{ cat.label }}
            </option>
          </select>
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">
              {{ isBalanceAdjustment ? 'مقدار تعدیل موجودی (ریال)' : 'مبلغ (ریال)' }}
            </label>
            <span v-if="hasValidAmount" class="money text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {{ formatCurrency(form.amount) }}
            </span>
          </div>
          <input
            v-model.number="form.amount"
            type="number"
            :min="isBalanceAdjustment ? 0 : 1"
            class="form-control font-bold"
            placeholder="مبلغ به ریال"
          />
          <RialTomanHint :amount="form.amount" :allow-zero="isBalanceAdjustment" />
        </div>

        <div>
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">تاریخ (شمسی)</label>
            <span v-if="getPersianDayName(form.date)" class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
              {{ getPersianDayName(form.date) }}
            </span>
          </div>
          <input
            v-model="form.date"
            type="text"
            class="form-control text-left font-mono"
            dir="ltr"
            placeholder="1405/05/10"
          />
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">توضیحات</label>
          <input
            v-model="form.description"
            type="text"
            class="form-control"
            placeholder="عنوان یا توضیحات اختیاری..."
            spellcheck="false"
            autocomplete="off"
          />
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
