<script setup lang="ts">
import moment from 'jalali-moment'

const props = defineProps<{ accountId: string; currentBalance?: number }>()
const emit = defineEmits(['close', 'created'])

const { formatCurrency, getPersianDayName } = useFormat()
const { getCategoriesForFlow, fetchCategories } = useCategories()
const showCategoryManager = ref(false)

onMounted(() => {
  fetchCategories()
})

onKeyStroke('Escape', () => emit('close'))

const form = reactive({
  type: 'expense' as 'income' | 'expense' | 'balance',
  category: '',
  amount: 0,
  description: '',
  date: moment().format('jYYYY/jMM/jDD'),
  isUnnecessary: false
})

const availableCategories = computed(() =>
  form.type === 'balance' ? [] : getCategoriesForFlow(form.type)
)

watch(() => form.type, () => {
  form.category = ''
})

const error = ref('')
const loading = ref(false)

const isBalanceMode = computed(() => form.type === 'balance')
const hasValidAmount = computed(() =>
  typeof form.amount === 'number' &&
  !Number.isNaN(form.amount) &&
  (isBalanceMode.value ? form.amount >= 0 : form.amount > 0)
)
const balanceDelta = computed(() => {
  if (props.currentBalance === undefined) return 0
  const target = typeof form.amount === 'number' && !Number.isNaN(form.amount) ? form.amount : 0
  return target - props.currentBalance
})

async function handleSubmit() {
  if (!hasValidAmount.value) {
    error.value = isBalanceMode.value ? 'موجودی معتبر را وارد کنید' : 'مبلغ را وارد کنید'
    return
  }
  if (!form.date) {
    error.value = 'تاریخ را وارد کنید'
    return
  }

  const gregorianDate = moment(form.date, 'jYYYY/jMM/jDD').toDate()

  loading.value = true
  try {
    await $fetch('/api/transactions', {
      method: 'POST',
      body: {
        bankAccountId: parseInt(props.accountId),
        type: form.type,
        category: form.type === 'balance' ? null : (form.category || null),
        amount: form.amount,
        description: form.description || null,
        date: gregorianDate.toISOString(),
        isUnnecessary: form.type === 'expense' ? form.isUnnecessary : false
      }
    })
    emit('created')
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ایجاد تراکنش'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="modal-backdrop" role="dialog" aria-modal="true" @click.self="emit('close')">
    <div class="modal-panel">
      <div class="flex items-center justify-between mb-6">
        <h2 class="text-base font-extrabold text-slate-900 dark:text-white">تراکنش جدید</h2>
        <button @click="emit('close')" class="icon-button h-8 w-8 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" aria-label="بستن پنجره">
          <Icon name="lucide:x" class="w-4 h-4" />
        </button>
      </div>

      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div v-if="error" class="bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-semibold rounded-xl px-4 py-3">
          {{ error }}
        </div>

        <div class="grid grid-cols-3 p-1 gap-1 rounded-xl bg-slate-100/90 dark:bg-slate-950 border border-slate-200/90 dark:border-slate-800">
          <button
            type="button"
            @click="form.type = 'income'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'income' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >درآمد (+)</button>
          <button
            type="button"
            @click="form.type = 'expense'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'expense' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >هزینه (-)</button>
          <button
            type="button"
            @click="form.type = 'balance'"
            class="py-2 text-xs font-bold rounded-lg transition-all"
            :class="form.type === 'balance' ? 'bg-sky-600 text-white shadow-xs' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'"
          >موجودی</button>
        </div>

        <div v-if="!isBalanceMode">
          <div class="flex items-center justify-between mb-1.5">
            <label class="block text-xs font-bold text-slate-700 dark:text-slate-300">دسته‌بندی (اختیاری)</label>
            <button
              type="button"
              class="inline-flex items-center gap-1 text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400 hover:underline"
              @click="showCategoryManager = true"
            >
              <Icon name="lucide:plus" class="h-3 w-3" />
              <span>مدیریت دسته‌بندی‌ها</span>
            </button>
          </div>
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
              {{ isBalanceMode ? 'موجودی کل جدید (ریال)' : 'مبلغ (ریال)' }}
            </label>
            <span v-if="hasValidAmount" class="money text-xs font-bold text-emerald-700 dark:text-emerald-400">
              {{ formatCurrency(form.amount) }}
            </span>
          </div>
          <input
            v-model.number="form.amount"
            type="number"
            :min="isBalanceMode ? 0 : 1"
            class="form-control font-bold"
            :placeholder="isBalanceMode ? 'موجودی کل حساب به ریال' : 'مبلغ به ریال'"
          />
          <RialTomanHint :amount="form.amount" :allow-zero="isBalanceMode" />
          <div
            v-if="isBalanceMode && currentBalance !== undefined"
            class="mt-2 flex items-center justify-between rounded-xl border border-sky-200/80 dark:border-sky-800/60 bg-sky-50/70 dark:bg-sky-950/30 px-3 py-2 text-[11px] font-bold"
          >
            <span class="text-slate-600 dark:text-slate-300">
              موجودی فعلی: <bdi class="money">{{ formatCurrency(currentBalance) }}</bdi>
            </span>
            <span
              class="money"
              :class="balanceDelta > 0 ? 'text-emerald-600 dark:text-emerald-400' : (balanceDelta < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500 dark:text-slate-400')"
            >
              تغییر: {{ balanceDelta > 0 ? '+' : (balanceDelta < 0 ? '-' : '') }}{{ formatCurrency(Math.abs(balanceDelta)) }}
            </span>
          </div>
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
            placeholder="عنوان یا توضیحات تراکنش..."
            spellcheck="false"
            autocomplete="off"
          />
        </div>

        <label v-if="form.type === 'expense'" class="flex items-center gap-2.5 rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 cursor-pointer select-none transition hover:bg-amber-50 dark:hover:bg-amber-950/50">
          <input
            v-model="form.isUnnecessary"
            type="checkbox"
            class="h-4 w-4 rounded border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 text-amber-600 focus:ring-amber-500"
          />
          <div class="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-300">
            <Icon name="bx:bxs-star" class="h-4 w-4 text-amber-500 dark:text-amber-400" />
            <span>هزینه غیرضروری (قابل پس‌انداز)</span>
          </div>
        </label>

        <button
          type="submit"
          :disabled="loading"
          class="primary-button w-full mt-2"
        >
          <span v-if="loading">در حال ذخیره...</span>
          <span v-else>{{ isBalanceMode ? 'ثبت موجودی' : 'ذخیره تراکنش' }}</span>
        </button>
      </form>
    </div>

    <CategoryManagerModal
      v-if="showCategoryManager"
      :initial-flow="form.type === 'income' ? 'income' : 'expense'"
      @close="showCategoryManager = false"
    />
  </div>
</template>
