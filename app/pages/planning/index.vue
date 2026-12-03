<script setup lang="ts">
import moment from 'jalali-moment'
import type { BankAccount } from '~/types'

interface BudgetRow {
  id: number
  category: string
  year: number
  month: number
  limitAmount: number
  spent: number
}

interface BudgetsResponse {
  year: number
  month: number
  budgets: BudgetRow[]
}

interface RecurringRow {
  id: number
  title: string
  kind: 'bank' | 'cash'
  bankAccountId: number | null
  type: 'income' | 'expense'
  category: string | null
  amount: number
  dayOfMonth: number
  nextDueDate: string
  isActive: boolean
  note: string | null
  bankAccount: { id: number; name: string; icon: string } | null
}

interface SavingsGoalRow {
  id: number
  title: string
  targetAmount: number
  currentAmount: number
  deadline: string | null
  note: string | null
  isCompleted: boolean
}

const { formatCurrency, formatNumber, toJalali, getPersianMonthName } = useFormat()
const { confirm } = useConfirm()
const toast = useToast()
const { getCategoriesForFlow, getCategoryMeta, fetchCategories } = useCategories()
const showCategoryManager = ref(false)

await fetchCategories()

const activeTab = ref<'budgets' | 'recurring' | 'goals'>('budgets')

const now = moment()
const budgetYear = ref(Number(now.format('jYYYY')))
const budgetMonth = ref(Number(now.format('jMM')))

const { data: accounts } = await useFetch<BankAccount[]>('/api/accounts')
const { data: budgetsData, refresh: refreshBudgets } = await useFetch<BudgetsResponse>('/api/budgets', {
  query: computed(() => ({ year: budgetYear.value, month: budgetMonth.value }))
})
const { data: recurringList, refresh: refreshRecurring } = await useFetch<RecurringRow[]>('/api/recurring')
const { data: goalsList, refresh: refreshGoals } = await useFetch<SavingsGoalRow[]>('/api/goals')

// 1. Budgets Form
const expenseCategories = computed(() => getCategoriesForFlow('expense'))
const budgetForm = reactive({
  category: 'food',
  limitAmount: 0
})
const savingBudget = ref(false)

async function saveBudget() {
  if (!budgetForm.limitAmount || budgetForm.limitAmount <= 0) {
    toast.error('سقف بودجه معتبر وارد کنید')
    return
  }
  savingBudget.value = true
  try {
    await $fetch('/api/budgets', {
      method: 'POST',
      body: {
        category: budgetForm.category,
        year: budgetYear.value,
        month: budgetMonth.value,
        limitAmount: budgetForm.limitAmount
      }
    })
    budgetForm.limitAmount = 0
    await refreshBudgets()
    toast.success('بودجه ماهانه ذخیره شد')
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در ثبت بودجه')
  } finally {
    savingBudget.value = false
  }
}

async function deleteBudget(id: number) {
  const ok = await confirm({
    title: 'حذف بودجه',
    message: 'آیا از حذف این بودجه ماهانه مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!ok) return
  await $fetch(`/api/budgets/${id}`, { method: 'DELETE' })
  await refreshBudgets()
  toast.success('بودجه حذف شد')
}

// 2. Recurring Form
const recForm = reactive({
  title: '',
  kind: 'bank' as 'bank' | 'cash',
  bankAccountId: accounts.value?.[0]?.id || 0,
  type: 'expense' as 'income' | 'expense',
  category: 'bills',
  amount: 0,
  nextDueJalali: moment().format('jYYYY/jMM/jDD'),
  note: ''
})
const savingRec = ref(false)

watch(accounts, (list) => {
  if (list?.length && !recForm.bankAccountId) {
    recForm.bankAccountId = list[0]!.id
  }
})

async function createRecurring() {
  if (!recForm.title.trim() || !recForm.amount || recForm.amount <= 0) {
    toast.error('عنوان و مبلغ معتبر وارد کنید')
    return
  }
  if (recForm.kind === 'bank' && !recForm.bankAccountId) {
    toast.error('حساب بانکی را انتخاب کنید')
    return
  }
  const dueDate = moment(recForm.nextDueJalali, 'jYYYY/jMM/jDD').toDate()
  savingRec.value = true
  try {
    await $fetch('/api/recurring', {
      method: 'POST',
      body: {
        title: recForm.title,
        kind: recForm.kind,
        bankAccountId: recForm.kind === 'bank' ? recForm.bankAccountId : null,
        type: recForm.type,
        category: recForm.category || null,
        amount: recForm.amount,
        nextDueDate: dueDate.toISOString(),
        note: recForm.note || null
      }
    })
    recForm.title = ''
    recForm.amount = 0
    recForm.note = ''
    await refreshRecurring()
    toast.success('تراکنش دوره‌ای ثبت شد')
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در ثبت تراکنش دوره‌ای')
  } finally {
    savingRec.value = false
  }
}

async function executeRecurring(id: number) {
  try {
    await $fetch(`/api/recurring/${id}/execute`, { method: 'POST' })
    await Promise.all([refreshRecurring(), refreshBudgets()])
    toast.success('تراکنش ثبت و سررسید بعدی به‌روزرسانی شد')
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در اجرای تراکنش دوره‌ای')
  }
}

async function deleteRecurring(id: number) {
  const ok = await confirm({
    title: 'حذف پرداخت دوره‌ای',
    message: 'آیا از حذف این مورد دوره‌ای مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!ok) return
  await $fetch(`/api/recurring/${id}`, { method: 'DELETE' })
  await refreshRecurring()
  toast.success('حذف شد')
}

// 3. Savings Goals Form
const goalForm = reactive({
  title: '',
  targetAmount: 0,
  currentAmount: 0,
  deadlineJalali: '',
  note: ''
})
const savingGoal = ref(false)
const depositInputs = reactive<Record<number, number>>({})

async function createGoal() {
  if (!goalForm.title.trim() || !goalForm.targetAmount || goalForm.targetAmount <= 0) {
    toast.error('عنوان و مبلغ هدف معتبر را وارد کنید')
    return
  }
  const deadline = goalForm.deadlineJalali.trim()
    ? moment(goalForm.deadlineJalali.trim(), 'jYYYY/jMM/jDD').toDate().toISOString()
    : null
  savingGoal.value = true
  try {
    await $fetch('/api/goals', {
      method: 'POST',
      body: {
        title: goalForm.title,
        targetAmount: goalForm.targetAmount,
        currentAmount: goalForm.currentAmount || 0,
        deadline,
        note: goalForm.note || null
      }
    })
    goalForm.title = ''
    goalForm.targetAmount = 0
    goalForm.currentAmount = 0
    goalForm.deadlineJalali = ''
    goalForm.note = ''
    await refreshGoals()
    toast.success('هدف پس‌انداز ایجاد شد')
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در ایجاد هدف')
  } finally {
    savingGoal.value = false
  }
}

async function depositToGoal(goalId: number) {
  const addAmount = Number(depositInputs[goalId] || 0)
  if (!addAmount || addAmount <= 0) {
    toast.error('مبلغ افزایش را وارد کنید')
    return
  }
  await $fetch(`/api/goals/${goalId}`, {
    method: 'PATCH',
    body: { addAmount }
  })
  depositInputs[goalId] = 0
  await refreshGoals()
  toast.success('موجودی هدف پس‌انداز به‌روزرسانی شد')
}

async function deleteGoal(goalId: number) {
  const ok = await confirm({
    title: 'حذف هدف پس‌انداز',
    message: 'آیا از حذف این هدف پس‌انداز مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!ok) return
  await $fetch(`/api/goals/${goalId}`, { method: 'DELETE' })
  await refreshGoals()
  toast.success('هدف حذف شد')
}

function percentOf(part: number, total: number) {
  if (!total || total <= 0) return 0
  return Math.min(100, Math.round((part / total) * 100))
}
</script>

<template>
  <div class="page-shell">
    <header class="surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="page-heading">برنامه‌ریزی مالی: بودجه، اقساط و اهداف</h1>
        <p class="page-kicker">کنترل سقف هزینه ماهانه، مدیریت پرداخت‌های دوره‌ای و پیگیری اهداف پس‌انداز</p>
      </div>
      <div class="segmented">
        <button @click="activeTab = 'budgets'" :class="activeTab === 'budgets' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">
          بودجه‌بندی ماهانه
        </button>
        <button @click="activeTab = 'recurring'" :class="activeTab === 'recurring' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">
          اقساط و دوره‌ای‌ها
        </button>
        <button @click="activeTab = 'goals'" :class="activeTab === 'goals' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">
          اهداف پس‌انداز
        </button>
      </div>
    </header>

    <!-- Tab 1: Monthly Budgets -->
    <section v-if="activeTab === 'budgets'" class="space-y-4">
      <div class="classic-panel">
        <div class="classic-panel-header">
          <span>تنظیم سقف بودجه — {{ getPersianMonthName(budgetMonth) }} {{ budgetYear }}</span>
          <button
            type="button"
            class="inline-flex items-center gap-1 rounded-[2px] border border-white/25 bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white hover:bg-white/20 transition"
            @click="showCategoryManager = true"
          >
            <Icon name="lucide:tag" class="h-3 w-3" />
            <span>مدیریت دسته‌بندی‌ها</span>
          </button>
        </div>
        <form @submit.prevent="saveBudget" class="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3 sm:items-end">
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">دسته‌بندی هزینه</label>
            <select v-model="budgetForm.category" class="form-control text-xs font-bold">
              <option v-for="cat in expenseCategories" :key="cat.id" :value="cat.id">{{ cat.label }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">سقف بودجه ماهانه (ریال)</label>
            <input v-model.number="budgetForm.limitAmount" type="number" min="1" class="form-control font-bold" />
            <RialTomanHint :amount="budgetForm.limitAmount" />
          </div>
          <button type="submit" :disabled="savingBudget" class="primary-button">
            {{ savingBudget ? 'در حال ذخیره...' : 'ثبت / بروزرسانی بودجه' }}
          </button>
        </form>
      </div>

      <div v-if="budgetsData?.budgets?.length" class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <article v-for="b in budgetsData.budgets" :key="b.id" class="surface p-4">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <Icon :name="getCategoryMeta(b.category)?.icon || 'lucide:tag'" class="h-4 w-4 text-[#2c5d9b]" />
              <h3 class="text-sm font-extrabold text-[#14335c] dark:text-white">{{ getCategoryMeta(b.category)?.label || b.category }}</h3>
            </div>
            <button @click="deleteBudget(b.id)" class="icon-button h-7 w-7 text-rose-600" title="حذف">
              <Icon name="lucide:trash-2" class="h-3.5 w-3.5" />
            </button>
          </div>
          <div class="mt-3 flex items-center justify-between text-xs font-semibold">
            <span>هزینه‌شده: <bdi class="money font-extrabold">{{ formatCurrency(b.spent) }}</bdi></span>
            <span>سقف: <bdi class="money font-extrabold">{{ formatCurrency(b.limitAmount) }}</bdi></span>
          </div>
          <div class="mt-2 h-2 w-full overflow-hidden rounded-[2px] bg-[#e6eef8] dark:bg-slate-800">
            <div
              class="h-full transition-all"
              :class="b.spent > b.limitAmount ? 'bg-rose-600' : (b.spent >= b.limitAmount * 0.8 ? 'bg-amber-500' : 'bg-emerald-600')"
              :style="{ width: `${percentOf(b.spent, b.limitAmount)}%` }"
            />
          </div>
          <p v-if="b.spent > b.limitAmount" class="mt-1.5 text-[11px] font-bold text-rose-600">
            هشدار: از سقف بودجه فراتر رفته‌اید!
          </p>
        </article>
      </div>
      <div v-else class="empty-state">
        <p class="text-xs font-semibold text-[#516680]">هنوز بودجه‌ای برای این ماه تنظیم نشده است.</p>
      </div>
    </section>

    <!-- Tab 2: Recurring Transactions -->
    <section v-else-if="activeTab === 'recurring'" class="space-y-4">
      <div class="classic-panel">
        <div class="classic-panel-header">
          <span>افزودن قسط یا تراکنش دوره‌ای ماهانه</span>
        </div>
        <form @submit.prevent="createRecurring" class="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">عنوان</label>
            <input v-model="recForm.title" type="text" class="form-control text-xs" placeholder="مثلاً قسط وام یا اجاره" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">نوع</label>
            <select v-model="recForm.type" class="form-control text-xs font-bold">
              <option value="expense">هزینه (-)</option>
              <option value="income">درآمد (+)</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">دسته‌بندی</label>
            <select v-model="recForm.category" class="form-control text-xs font-bold">
              <option v-for="cat in getCategoriesForFlow(recForm.type)" :key="cat.id" :value="cat.id">{{ cat.label }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">محل پرداخت</label>
            <select v-model="recForm.kind" class="form-control text-xs font-bold">
              <option value="bank">حساب بانکی</option>
              <option value="cash">کیف پول نقدی</option>
            </select>
          </div>
          <div v-if="recForm.kind === 'bank'">
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">حساب بانکی</label>
            <select v-model.number="recForm.bankAccountId" class="form-control text-xs font-bold">
              <option v-for="acc in accounts" :key="acc.id" :value="acc.id">{{ acc.name }}</option>
            </select>
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">مبلغ (ریال)</label>
            <input v-model.number="recForm.amount" type="number" min="1" class="form-control font-bold" />
            <RialTomanHint :amount="recForm.amount" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">سررسید بعدی (شمسی)</label>
            <input v-model="recForm.nextDueJalali" type="text" dir="ltr" class="form-control text-right font-bold" />
          </div>
          <div class="flex items-end">
            <button type="submit" :disabled="savingRec" class="primary-button w-full">
              {{ savingRec ? 'در حال ثبت...' : 'افزودن مورد دوره‌ای' }}
            </button>
          </div>
        </form>
      </div>

      <div v-if="recurringList?.length" class="classic-panel divide-y divide-[#d4e0ee] dark:divide-slate-800">
        <div v-for="item in recurringList" :key="item.id" class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-extrabold text-sm text-[#14335c] dark:text-white">{{ item.title }}</span>
              <span class="rounded-[2px] border border-[#b6c7dc] bg-[#eef4fb] dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-[#2c5d9b]">
                {{ item.bankAccount?.name || 'کیف پول نقدی' }}
              </span>
            </div>
            <p class="mt-1 text-xs text-[#516680] dark:text-slate-400">
              مبلغ: <bdi class="money font-bold text-slate-900 dark:text-white">{{ formatCurrency(item.amount) }}</bdi>
              · سررسید بعدی: <bdi class="font-bold">{{ toJalali(item.nextDueDate) }}</bdi>
            </p>
          </div>
          <div class="flex items-center gap-2">
            <button @click="executeRecurring(item.id)" class="primary-button text-xs">
              <Icon name="lucide:check" class="h-3.5 w-3.5" />
              ثبت در تراکنش‌ها
            </button>
            <button @click="deleteRecurring(item.id)" class="icon-button h-8 w-8 text-rose-600" title="حذف">
              <Icon name="lucide:trash-2" class="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        <p class="text-xs font-semibold text-[#516680]">هنوز قسط یا پرداخت دوره‌ای ثبت نشده است.</p>
      </div>
    </section>

    <!-- Tab 3: Savings Goals -->
    <section v-else class="space-y-4">
      <div class="classic-panel">
        <div class="classic-panel-header">
          <span>تعریف هدف پس‌انداز جدید</span>
        </div>
        <form @submit.prevent="createGoal" class="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">عنوان هدف</label>
            <input v-model="goalForm.title" type="text" class="form-control text-xs" placeholder="مثلاً صندوق اضطراری یا سفر" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">مبلغ هدف (ریال)</label>
            <input v-model.number="goalForm.targetAmount" type="number" min="1" class="form-control font-bold" />
            <RialTomanHint :amount="goalForm.targetAmount" />
          </div>
          <div>
            <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">موجودی اولیه (ریال)</label>
            <input v-model.number="goalForm.currentAmount" type="number" min="0" class="form-control font-bold" />
            <RialTomanHint :amount="goalForm.currentAmount" allow-zero />
          </div>
          <div class="flex items-end">
            <button type="submit" :disabled="savingGoal" class="primary-button w-full">
              {{ savingGoal ? 'در حال ثبت...' : 'ایجاد هدف پس‌انداز' }}
            </button>
          </div>
        </form>
      </div>

      <div v-if="goalsList?.length" class="grid grid-cols-1 gap-3 md:grid-cols-2">
        <article v-for="g in goalsList" :key="g.id" class="surface p-4 space-y-3">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <Icon name="lucide:target" class="h-4 w-4 text-[#2c5d9b]" />
              <h3 class="font-extrabold text-sm text-[#14335c] dark:text-white">{{ g.title }}</h3>
              <span v-if="g.isCompleted" class="rounded-[2px] bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">تکمیل شده</span>
            </div>
            <button @click="deleteGoal(g.id)" class="icon-button h-7 w-7 text-rose-600">
              <Icon name="lucide:trash-2" class="h-3.5 w-3.5" />
            </button>
          </div>
          <div class="flex justify-between text-xs font-semibold">
            <span>پس‌انداز فعلی: <bdi class="money font-extrabold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(g.currentAmount) }}</bdi></span>
            <span>هدف: <bdi class="money font-extrabold">{{ formatCurrency(g.targetAmount) }}</bdi></span>
          </div>
          <div class="h-2 w-full overflow-hidden rounded-[2px] bg-[#e6eef8] dark:bg-slate-800">
            <div class="h-full bg-[#2c5d9b] transition-all" :style="{ width: `${percentOf(g.currentAmount, g.targetAmount)}%` }" />
          </div>
          <div class="flex items-center gap-2 pt-1">
            <input v-model.number="depositInputs[g.id]" type="number" min="1" class="form-control text-xs font-bold" placeholder="افزودن مبلغ به ریال..." />
            <button @click="depositToGoal(g.id)" class="secondary-button shrink-0 text-xs">افزایش</button>
          </div>
          <RialTomanHint :amount="depositInputs[g.id] || 0" />
        </article>
      </div>
      <div v-else class="empty-state">
        <p class="text-xs font-semibold text-[#516680]">هنوز هدف پس‌اندازی تعریف نشده است.</p>
      </div>
    </section>

    <CategoryManagerModal
      v-if="showCategoryManager"
      initial-flow="expense"
      @close="showCategoryManager = false"
    />
  </div>
</template>
