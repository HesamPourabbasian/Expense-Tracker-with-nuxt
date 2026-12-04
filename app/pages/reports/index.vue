<script setup lang="ts">
import moment from 'jalali-moment'
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  BarElement,
  CategoryScale,
  LinearScale,
  ArcElement
} from 'chart.js'
import { Bar, Doughnut } from 'vue-chartjs'

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale, ArcElement)

interface ReportsResponse {
  netWorth: {
    bankTotal: number
    cashTotal: number
    cryptoTotal: number
    physicalTotal: number
    owedToMe: number
    iOwe: number
    total: number
  }
  monthlySeries: Array<{ key: string; label: string; income: number; expense: number }>
  categoryBreakdown: Array<{ id: string; label: string; color: string; amount: number }>
  expenseSplit: { necessaryTotal: number; unnecessaryTotal: number }
  searchResults: Array<{
    uid: string
    source: 'bank' | 'cash'
    accountName: string
    accountIcon: string
    type: string
    category: string | null
    amount: number
    description: string | null
    date: string
  }>
}

const { formatCurrency, formatNumber, toJalali } = useFormat()
const { categories, getCategoryMeta, fetchCategories } = useCategories()
const { user } = useAuth()

await fetchCategories()

const filters = reactive({
  q: '',
  source: 'all',
  type: '',
  category: '',
  fromJalali: '',
  toJalali: '',
  minAmount: '',
  maxAmount: ''
})

function parseJalaliInput(raw: string): moment.Moment | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const m = moment(trimmed, ['jYYYY/jMM/jDD', 'jYYYY/jM/jD'], true)
  return m.isValid() ? m : null
}

const queryParams = computed(() => {
  const params: Record<string, string> = {}
  if (filters.q.trim()) params.q = filters.q.trim()
  if (filters.source !== 'all') params.source = filters.source
  if (filters.type) params.type = filters.type
  if (filters.category) params.category = filters.category
  if (filters.minAmount) params.minAmount = String(filters.minAmount)
  if (filters.maxAmount) params.maxAmount = String(filters.maxAmount)

  const fromMoment = parseJalaliInput(filters.fromJalali)
  if (fromMoment) params.fromDate = fromMoment.startOf('day').toISOString()

  const toMoment = parseJalaliInput(filters.toJalali)
  if (toMoment) params.toDate = toMoment.endOf('day').toISOString()

  return params
})

const { data, status } = await useFetch<ReportsResponse>('/api/reports/overview', {
  query: queryParams
})

const exportUrl = computed(() => {
  const qs = new URLSearchParams(queryParams.value).toString()
  return qs ? `/api/reports/export?${qs}` : '/api/reports/export'
})

const typeLabels: Record<string, string> = {
  income: 'درآمد',
  expense: 'هزینه',
  transfer: 'انتقال',
  balance: 'تنظیم موجودی'
}

const sourceLabels: Record<string, string> = {
  all: 'همه (بانکی و نقدی)',
  bank: 'حساب‌های بانکی',
  cash: 'کیف پول نقدی'
}

const activeFilterBadges = computed(() => {
  const list: string[] = []
  if (filters.q.trim()) list.push(`جستجو: «${filters.q.trim()}»`)
  if (filters.source !== 'all') list.push(`منبع: ${sourceLabels[filters.source] || filters.source}`)
  if (filters.type) list.push(`نوع: ${typeLabels[filters.type] || filters.type}`)
  if (filters.category) list.push(`دسته‌بندی: ${getCategoryMeta(filters.category)?.label || filters.category}`)
  if (filters.fromJalali.trim()) list.push(`از تاریخ: ${filters.fromJalali.trim()}`)
  if (filters.toJalali.trim()) list.push(`تا تاریخ: ${filters.toJalali.trim()}`)
  if (filters.minAmount) list.push(`حداقل مبلغ: ${formatCurrency(Number(filters.minAmount))}`)
  if (filters.maxAmount) list.push(`حداکثر مبلغ: ${formatCurrency(Number(filters.maxAmount))}`)
  return list
})

const filteredSummary = computed(() => {
  const rows = data.value?.searchResults || []
  let income = 0
  let expense = 0
  for (const r of rows) {
    if (r.type === 'income') income += r.amount
    else if (r.type === 'expense') expense += r.amount
  }
  return {
    count: rows.length,
    income,
    expense,
    net: income - expense
  }
})

const categoryTotal = computed(() => {
  return (data.value?.categoryBreakdown || []).reduce((sum, c) => sum + c.amount, 0)
})

const barChartData = computed(() => {
  const series = data.value?.monthlySeries || []
  return {
    labels: series.map(s => s.label),
    datasets: [
      {
        label: 'درآمد',
        data: series.map(s => s.income),
        backgroundColor: '#10b981',
        borderRadius: 4
      },
      {
        label: 'هزینه',
        data: series.map(s => s.expense),
        backgroundColor: '#f43f5e',
        borderRadius: 4
      }
    ]
  }
})

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  devicePixelRatio: 2,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#475569',
        font: { family: 'Vazirmatn', size: 11 }
      }
    }
  },
  scales: {
    x: {
      ticks: { color: '#475569', font: { family: 'Vazirmatn', size: 10 } },
      grid: { color: 'rgba(148, 163, 184, 0.2)' }
    },
    y: {
      ticks: { color: '#475569', font: { family: 'Vazirmatn', size: 10 } },
      grid: { color: 'rgba(148, 163, 184, 0.2)' }
    }
  }
}

const categoryChartData = computed(() => {
  const cats = data.value?.categoryBreakdown || []
  return {
    labels: cats.map(c => c.label),
    datasets: [
      {
        data: cats.map(c => c.amount),
        backgroundColor: cats.map(c => c.color),
        borderWidth: 1
      }
    ]
  }
})

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  devicePixelRatio: 2,
  plugins: {
    legend: {
      position: 'bottom' as const,
      labels: {
        color: '#475569',
        font: { family: 'Vazirmatn', size: 11 }
      }
    }
  }
}

const barWrapperRef = ref<HTMLElement | null>(null)
const doughnutWrapperRef = ref<HTMLElement | null>(null)
const barChartSnapshot = ref('')
const doughnutChartSnapshot = ref('')
const printTimestamp = ref('')
const hadDarkClassBeforePrint = ref(false)

function captureChartSnapshots() {
  const barCanvas = barWrapperRef.value?.querySelector('canvas')
  barChartSnapshot.value = barCanvas ? barCanvas.toDataURL('image/png') : ''

  const doughnutCanvas = doughnutWrapperRef.value?.querySelector('canvas')
  doughnutChartSnapshot.value = doughnutCanvas ? doughnutCanvas.toDataURL('image/png') : ''
}

function prepareForPrint() {
  printTimestamp.value = moment().format('jYYYY/jMM/jDD - HH:mm')
  captureChartSnapshots()

  const root = document.documentElement
  if (root.classList.contains('dark')) {
    hadDarkClassBeforePrint.value = true
    root.classList.remove('dark')
  }
}

function restoreAfterPrint() {
  if (hadDarkClassBeforePrint.value) {
    document.documentElement.classList.add('dark')
    hadDarkClassBeforePrint.value = false
  }
}

onMounted(() => {
  window.addEventListener('beforeprint', prepareForPrint)
  window.addEventListener('afterprint', restoreAfterPrint)
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeprint', prepareForPrint)
  window.removeEventListener('afterprint', restoreAfterPrint)
  restoreAfterPrint()
})

function resetFilters() {
  filters.q = ''
  filters.source = 'all'
  filters.type = ''
  filters.category = ''
  filters.fromJalali = ''
  filters.toJalali = ''
  filters.minAmount = ''
  filters.maxAmount = ''
}

async function printReport() {
  prepareForPrint()
  await nextTick()
  window.print()
}
</script>

<template>
  <div class="page-shell">
    <!-- Print-Only Official Report Banner -->
    <div class="hidden print:block border-2 border-[#1e3a5f] rounded-[4px] bg-white p-3.5 mb-3 print-avoid-break">
      <div class="flex items-start justify-between gap-4 border-b border-slate-200 pb-2.5">
        <div>
          <h1 class="text-base font-black text-[#14335c]">گزارش مالی، نمودارهای تحلیلی و تراکنش‌ها</h1>
          <p class="mt-0.5 text-[11px] font-semibold text-slate-600">
            سامانه مدیریت مالی خرج‌یار
            <span v-if="user?.username"> • کاربر: {{ user.username }}</span>
          </p>
        </div>
        <div class="text-left text-[11px] font-semibold text-slate-600">
          <p>تاریخ تهیه گزارش:</p>
          <p class="font-mono font-bold text-slate-900 mt-0.5" dir="ltr">{{ printTimestamp || moment().format('jYYYY/jMM/jDD - HH:mm') }}</p>
        </div>
      </div>
      <div class="mt-2 flex flex-wrap items-center gap-1.5 text-[10px]">
        <span class="font-bold text-slate-700">محدوده گزارش:</span>
        <template v-if="activeFilterBadges.length">
          <span
            v-for="badge in activeFilterBadges"
            :key="badge"
            class="rounded-[2px] border border-slate-300 bg-slate-100 px-2 py-0.5 font-semibold text-slate-800"
          >
            {{ badge }}
          </span>
        </template>
        <span v-else class="text-slate-600 font-medium">همه تراکنش‌های اخیر (بدون فیلتر محدودکننده)</span>
      </div>
    </div>

    <!-- Top Header (Screen) -->
    <header class="surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between print:hidden">
      <div>
        <h1 class="page-heading">گزارش‌ها، نمودارهای تحلیلی و جستجو</h1>
        <p class="page-kicker">روند ۶ ماهه درآمد و هزینه، سهم دسته‌بندی‌ها، ثروت خالص و خروجی اکسل / PDF</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <a :href="exportUrl" download class="primary-button">
          <Icon name="lucide:download" class="h-4 w-4" />
          خروجی اکسل (CSV)
        </a>
        <button type="button" @click="printReport" class="secondary-button">
          <Icon name="lucide:printer" class="h-4 w-4" />
          چاپ / PDF
        </button>
      </div>
    </header>

    <!-- Net Worth Classic Summary Panel -->
    <section v-if="data?.netWorth" class="classic-panel print-avoid-break">
      <div class="classic-panel-header">
        <span>خلاصه ثروت خالص کل (Net Worth)</span>
        <span class="text-[11px] text-[#d7e6f9]">جمع کل دارایی‌ها منهای بدهی‌ها</span>
      </div>
      <div class="grid grid-cols-2 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-3 lg:grid-cols-7 lg:divide-y-0 lg:divide-x lg:divide-x-reverse print:grid-cols-3 print:divide-y print:divide-x print:divide-x-reverse">
        <div class="col-span-2 sm:col-span-3 lg:col-span-1 print:col-span-3 bg-gradient-to-b from-[#2f5f9c] to-[#1e4476] dark:from-[#1b3356] dark:to-[#132540] p-3.5 print:px-4 print:py-2.5 text-white print:flex print:items-center print:justify-between">
          <p class="text-[11px] font-bold text-[#dce8f7]">ثروت خالص کل</p>
          <p class="money mt-1 print:mt-0 text-base font-black text-white">{{ formatCurrency(data.netWorth.total) }}</p>
        </div>
        <div class="p-3.5 print:p-2.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">حساب‌های بانکی</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.bankTotal) }}</p>
        </div>
        <div class="p-3.5 print:p-2.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">کیف پول نقدی</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.cashTotal) }}</p>
        </div>
        <div class="p-3.5 print:p-2.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">سبد رمزارز</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.cryptoTotal) }}</p>
        </div>
        <div class="p-3.5 print:p-2.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">طلا و ارز فیزیکی</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.physicalTotal) }}</p>
        </div>
        <div class="p-3.5 print:p-2.5">
          <p class="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">مطالبات (+)</p>
          <p class="money mt-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(data.netWorth.owedToMe) }}</p>
        </div>
        <div class="p-3.5 print:p-2.5">
          <p class="text-[11px] font-bold text-rose-700 dark:text-rose-400">بدهی‌ها (-)</p>
          <p class="money mt-1 text-xs font-extrabold text-rose-700 dark:text-rose-400">{{ formatCurrency(data.netWorth.iOwe) }}</p>
        </div>
      </div>
    </section>

    <!-- Charts Grid -->
    <section class="grid grid-cols-1 gap-4 lg:grid-cols-12 print:grid-cols-1 print:gap-3">
      <!-- 6-Month Bar Chart -->
      <div class="classic-panel lg:col-span-7 print:col-span-1 print-avoid-break">
        <div class="classic-panel-header">
          <span>نمودار روند درآمد و هزینه (۶ ماه اخیر)</span>
          <span class="text-[11px] text-[#d7e6f9]">بر حسب ریال</span>
        </div>
        <div ref="barWrapperRef" class="p-4 h-72 print:hidden">
          <ClientOnly>
            <Bar :data="barChartData" :options="barChartOptions" />
          </ClientOnly>
        </div>
        <div class="hidden print:block p-3">
          <img
            v-if="barChartSnapshot"
            :src="barChartSnapshot"
            alt="نمودار روند درآمد و هزینه ۶ ماه اخیر"
            class="w-full max-h-56 object-contain mx-auto"
          />
        </div>
      </div>

      <!-- Category Doughnut Chart + Breakdown -->
      <div class="classic-panel lg:col-span-5 print:col-span-1 print-avoid-break">
        <div class="classic-panel-header">
          <span>سهم هزینه‌های ماه جاری به تفکیک دسته‌بندی</span>
          <span v-if="data?.expenseSplit?.unnecessaryTotal" class="text-[11px] text-amber-200">
            غیرضروری: <bdi class="money">{{ formatCurrency(data.expenseSplit.unnecessaryTotal) }}</bdi>
          </span>
        </div>
        <div ref="doughnutWrapperRef" class="p-4 h-72 flex items-center justify-center print:hidden">
          <ClientOnly>
            <Doughnut v-if="data?.categoryBreakdown?.length" :data="categoryChartData" :options="doughnutOptions" />
            <p v-else class="text-xs font-semibold text-[#516680] dark:text-slate-400">
              هنوز هزینه‌ای در ماه جاری ثبت نشده است.
            </p>
          </ClientOnly>
        </div>

        <!-- Print-Friendly Category Chart + Exact Numbers Table -->
        <div class="hidden print:block p-3">
          <div v-if="data?.categoryBreakdown?.length" class="grid grid-cols-12 items-center gap-3">
            <div class="col-span-5">
              <img
                v-if="doughnutChartSnapshot"
                :src="doughnutChartSnapshot"
                alt="سهم هزینه‌های ماه جاری"
                class="w-full max-h-48 object-contain mx-auto"
              />
            </div>
            <div class="col-span-7 space-y-1.5">
              <div
                v-for="cat in data.categoryBreakdown"
                :key="cat.id"
                class="flex items-center justify-between gap-2 border-b border-slate-100 pb-1 text-[11px]"
              >
                <div class="flex items-center gap-1.5 min-w-0">
                  <span class="h-2.5 w-2.5 shrink-0 rounded-xs" :style="{ backgroundColor: cat.color }" />
                  <span class="truncate font-bold text-slate-800">{{ cat.label }}</span>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <span class="text-[10px] font-semibold text-slate-500">
                    {{ categoryTotal > 0 ? Math.round((cat.amount / categoryTotal) * 100) : 0 }}٪
                  </span>
                  <span class="money font-extrabold text-slate-900">{{ formatCurrency(cat.amount) }}</span>
                </div>
              </div>
              <div v-if="data?.expenseSplit" class="flex items-center justify-between pt-1 text-[10px] font-bold text-slate-600">
                <span>ضروری: <bdi class="money">{{ formatCurrency(data.expenseSplit.necessaryTotal) }}</bdi></span>
                <span>غیرضروری: <bdi class="money text-amber-700">{{ formatCurrency(data.expenseSplit.unnecessaryTotal) }}</bdi></span>
              </div>
            </div>
          </div>
          <p v-else class="py-4 text-center text-xs font-semibold text-slate-500">
            هنوز هزینه‌ای در ماه جاری ثبت نشده است.
          </p>
        </div>
      </div>
    </section>

    <!-- Global Search & Filter Panel -->
    <section class="classic-panel print-break-before">
      <div class="classic-panel-header">
        <span>جستجوی سراسری و فیلتر پیشرفته تراکنش‌ها</span>
        <div class="flex items-center gap-3">
          <span class="hidden print:inline text-[11px] text-[#d7e6f9]">
            {{ formatNumber(filteredSummary.count) }} تراکنش
          </span>
          <button type="button" @click="resetFilters" class="text-[11px] font-bold text-amber-200 hover:underline print:hidden">
            پاک‌کردن فیلترها
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 gap-3 border-b border-[#d4e0ee] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828] p-4 sm:grid-cols-2 lg:grid-cols-4 print:hidden">
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">متن توضیحات</label>
          <input v-model="filters.q" type="text" class="form-control text-xs" placeholder="جستجو در توضیحات..." />
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">منبع</label>
          <select v-model="filters.source" class="form-control text-xs font-bold">
            <option value="all">همه (بانکی و نقدی)</option>
            <option value="bank">فقط حساب‌های بانکی</option>
            <option value="cash">فقط کیف پول نقدی</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">نوع تراکنش</label>
          <select v-model="filters.type" class="form-control text-xs font-bold">
            <option value="">همه انواع</option>
            <option value="income">درآمد (+)</option>
            <option value="expense">هزینه (-)</option>
            <option value="transfer">انتقال وجه</option>
            <option value="balance">تنظیم موجودی</option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">دسته‌بندی</label>
          <select v-model="filters.category" class="form-control text-xs font-bold">
            <option value="">همه دسته‌بندی‌ها</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">
              {{ cat.label }}
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">از تاریخ شمسی</label>
          <input v-model="filters.fromJalali" type="text" dir="ltr" class="form-control text-right text-xs" placeholder="1405/01/01" />
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">تا تاریخ شمسی</label>
          <input v-model="filters.toJalali" type="text" dir="ltr" class="form-control text-right text-xs" placeholder="1405/12/29" />
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">حداقل مبلغ (ریال)</label>
          <input v-model="filters.minAmount" type="number" class="form-control text-xs" placeholder="0" />
        </div>
        <div>
          <label class="mb-1 block text-[11px] font-bold text-[#516680] dark:text-slate-400">حداکثر مبلغ (ریال)</label>
          <input v-model="filters.maxAmount" type="number" class="form-control text-xs" placeholder="بدون سقف" />
        </div>
      </div>

      <!-- Filtered Results Totals Strip -->
      <div
        v-if="data?.searchResults?.length"
        class="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-[#d4e0ee] dark:divide-slate-800 border-b border-[#d4e0ee] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-900/60 text-xs print:grid-cols-4 print:divide-y-0 print:divide-x print:divide-x-reverse print:bg-slate-50"
      >
        <div class="px-4 py-2 print:px-3 print:py-1.5 flex items-center justify-between gap-2">
          <span class="font-bold text-[#516680] dark:text-slate-400">تعداد نتایج:</span>
          <span class="font-extrabold text-[#14335c] dark:text-white">{{ formatNumber(filteredSummary.count) }} مورد</span>
        </div>
        <div class="px-4 py-2 print:px-3 print:py-1.5 flex items-center justify-between gap-2">
          <span class="font-bold text-emerald-700 dark:text-emerald-400">جمع درآمد:</span>
          <span class="money font-extrabold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(filteredSummary.income) }}</span>
        </div>
        <div class="px-4 py-2 print:px-3 print:py-1.5 flex items-center justify-between gap-2">
          <span class="font-bold text-rose-700 dark:text-rose-400">جمع هزینه:</span>
          <span class="money font-extrabold text-rose-700 dark:text-rose-400">{{ formatCurrency(filteredSummary.expense) }}</span>
        </div>
        <div class="px-4 py-2 print:px-3 print:py-1.5 flex items-center justify-between gap-2">
          <span class="font-bold text-[#516680] dark:text-slate-400">تراز خالص:</span>
          <span
            class="money font-extrabold"
            :class="filteredSummary.net >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'"
          >
            {{ formatCurrency(filteredSummary.net) }}
          </span>
        </div>
      </div>

      <div v-if="status === 'pending' && !data" class="p-8 text-center text-xs text-[#516680]">
        در حال بارگذاری گزارش...
      </div>

      <div v-else-if="data?.searchResults?.length" class="overflow-x-auto print:overflow-visible">
        <table class="w-full text-right text-xs print:text-[10.5px]">
          <thead class="border-b border-[#c5d4e8] dark:border-slate-800 bg-[#f4f7fb] dark:bg-[#0f1828] text-[#516680] dark:text-slate-400 print:bg-slate-100 print:text-slate-800">
            <tr>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold w-10 text-center">#</th>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold whitespace-nowrap">تاریخ</th>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold">حساب / منبع</th>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold whitespace-nowrap">نوع</th>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold">دسته‌بندی</th>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold">توضیحات</th>
              <th class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold text-left whitespace-nowrap">مبلغ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
            <tr
              v-for="(row, idx) in data.searchResults"
              :key="row.uid"
              class="hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40 print:even:bg-slate-50/70"
            >
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 text-center text-slate-400 font-mono">{{ formatNumber(idx + 1) }}</td>
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 font-semibold text-[#516680] dark:text-slate-400 whitespace-nowrap">{{ toJalali(row.date) }}</td>
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 font-bold text-[#14335c] dark:text-white whitespace-nowrap">{{ row.accountName }}</td>
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 whitespace-nowrap">
                <span
                  class="rounded-[2px] px-1.5 py-0.5 text-[10px] font-bold"
                  :class="row.type === 'income'
                    ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : (row.type === 'expense'
                        ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                        : 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300')"
                >
                  {{ typeLabels[row.type] || row.type }}
                </span>
              </td>
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 whitespace-nowrap">
                <span v-if="getCategoryMeta(row.category)" class="rounded-[2px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-[#2c5d9b] dark:text-primary-400">
                  {{ getCategoryMeta(row.category)?.label }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 text-slate-700 dark:text-slate-300 break-words max-w-[240px] print:max-w-[190px]">
                {{ row.description || '—' }}
              </td>
              <td class="px-3 py-2.5 print:px-2 print:py-1.5 text-left whitespace-nowrap">
                <span
                  class="money font-extrabold"
                  :class="row.type === 'income'
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : (row.type === 'expense' ? 'text-rose-700 dark:text-rose-400' : 'text-sky-700 dark:text-sky-400')"
                >
                  {{ formatCurrency(row.amount) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="border-t border-[#d4e0ee] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828] px-4 py-2 text-[11px] font-semibold text-[#516680] dark:text-slate-400 print:hidden">
          نمایش {{ formatNumber(data.searchResults.length) }} نتیجه اخیر منطبق با فیلتر
        </div>
      </div>

      <div v-else class="p-8 text-center text-xs font-semibold text-[#516680] dark:text-slate-400">
        تراکنشی با این مشخصات یافت نشد.
      </div>
    </section>
  </div>
</template>
