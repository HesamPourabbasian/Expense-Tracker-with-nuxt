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

const queryParams = computed(() => {
  const params: Record<string, string> = {}
  if (filters.q.trim()) params.q = filters.q.trim()
  if (filters.source !== 'all') params.source = filters.source
  if (filters.type) params.type = filters.type
  if (filters.category) params.category = filters.category
  if (filters.minAmount) params.minAmount = String(filters.minAmount)
  if (filters.maxAmount) params.maxAmount = String(filters.maxAmount)

  if (filters.fromJalali.trim()) {
    const m = moment(filters.fromJalali.trim(), 'jYYYY/jMM/jDD', true)
    if (m.isValid()) params.fromDate = m.startOf('day').toISOString()
  }
  if (filters.toJalali.trim()) {
    const m = moment(filters.toJalali.trim(), 'jYYYY/jMM/jDD', true)
    if (m.isValid()) params.toDate = m.endOf('day').toISOString()
  }
  return params
})

const { data, status, refresh } = await useFetch<ReportsResponse>('/api/reports/overview', {
  query: queryParams
})

const exportUrl = computed(() => {
  const qs = new URLSearchParams(queryParams.value).toString()
  return qs ? `/api/reports/export?${qs}` : '/api/reports/export'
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
  plugins: {
    legend: { position: 'bottom' as const, labels: { font: { family: 'Vazirmatn', size: 11 } } }
  },
  scales: {
    x: { ticks: { font: { family: 'Vazirmatn', size: 10 } } },
    y: { ticks: { font: { family: 'Vazirmatn', size: 10 } } }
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
  plugins: {
    legend: { position: 'bottom' as const, labels: { font: { family: 'Vazirmatn', size: 11 } } }
  }
}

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

function printReport() {
  window.print()
}
</script>

<template>
  <div class="page-shell">
    <!-- Top Header -->
    <header class="surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="page-heading">گزارش‌ها، نمودارهای تحلیلی و جستجو</h1>
        <p class="page-kicker">روند ۶ ماهه درآمد و هزینه، سهم دسته‌بندی‌ها، ثروت خالص و خروجی اکسل</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 print:hidden">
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
    <section v-if="data?.netWorth" class="classic-panel">
      <div class="classic-panel-header">
        <span>خلاصه ثروت خالص کل (Net Worth)</span>
        <span class="text-[11px] text-[#d7e6f9]">جمع کل دارایی‌ها منهای بدهی‌ها</span>
      </div>
      <div class="grid grid-cols-2 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-3 lg:grid-cols-7 lg:divide-y-0 lg:divide-x lg:divide-x-reverse">
        <div class="col-span-2 sm:col-span-3 lg:col-span-1 bg-gradient-to-b from-[#2f5f9c] to-[#1e4476] dark:from-[#1b3356] dark:to-[#132540] p-3.5 text-white">
          <p class="text-[11px] font-bold text-[#dce8f7]">ثروت خالص کل</p>
          <p class="money mt-1 text-base font-black text-white">{{ formatCurrency(data.netWorth.total) }}</p>
        </div>
        <div class="p-3.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">حساب‌های بانکی</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.bankTotal) }}</p>
        </div>
        <div class="p-3.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">کیف پول نقدی</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.cashTotal) }}</p>
        </div>
        <div class="p-3.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">سبد رمزارز</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.cryptoTotal) }}</p>
        </div>
        <div class="p-3.5">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">طلا و ارز فیزیکی</p>
          <p class="money mt-1 text-xs font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data.netWorth.physicalTotal) }}</p>
        </div>
        <div class="p-3.5">
          <p class="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">مطالبات (+)</p>
          <p class="money mt-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-400">{{ formatCurrency(data.netWorth.owedToMe) }}</p>
        </div>
        <div class="p-3.5">
          <p class="text-[11px] font-bold text-rose-700 dark:text-rose-400">بدهی‌ها (-)</p>
          <p class="money mt-1 text-xs font-extrabold text-rose-700 dark:text-rose-400">{{ formatCurrency(data.netWorth.iOwe) }}</p>
        </div>
      </div>
    </section>

    <!-- Charts Grid -->
    <section class="grid grid-cols-1 gap-4 lg:grid-cols-12">
      <!-- 6-Month Bar Chart -->
      <div class="classic-panel lg:col-span-7">
        <div class="classic-panel-header">
          <span>نمودار روند درآمد و هزینه (۶ ماه اخیر)</span>
          <span class="text-[11px] text-[#d7e6f9]">بر حسب ریال</span>
        </div>
        <div class="p-4 h-72">
          <ClientOnly>
            <Bar :data="barChartData" :options="barChartOptions" />
          </ClientOnly>
        </div>
      </div>

      <!-- Category Doughnut Chart -->
      <div class="classic-panel lg:col-span-5">
        <div class="classic-panel-header">
          <span>سهم هزینه‌های ماه جاری به تفکیک دسته‌بندی</span>
          <span v-if="data?.expenseSplit?.unnecessaryTotal" class="text-[11px] text-amber-200">
            غیرضروری: <bdi class="money">{{ formatCurrency(data.expenseSplit.unnecessaryTotal) }}</bdi>
          </span>
        </div>
        <div class="p-4 h-72 flex items-center justify-center">
          <ClientOnly>
            <Doughnut v-if="data?.categoryBreakdown?.length" :data="categoryChartData" :options="doughnutOptions" />
            <p v-else class="text-xs font-semibold text-[#516680] dark:text-slate-400">
              هنوز هزینه‌ای در ماه جاری ثبت نشده است.
            </p>
          </ClientOnly>
        </div>
      </div>
    </section>

    <!-- Global Search & Filter Panel -->
    <section class="classic-panel">
      <div class="classic-panel-header">
        <span>جستجوی سراسری و فیلتر پیشرفته تراکنش‌ها</span>
        <button type="button" @click="resetFilters" class="text-[11px] font-bold text-amber-200 hover:underline print:hidden">
          پاک‌کردن فیلترها
        </button>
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

      <div v-if="status === 'pending' && !data" class="p-8 text-center text-xs text-[#516680]">
        در حال بارگذاری گزارش...
      </div>

      <div v-else-if="data?.searchResults?.length" class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="border-b border-[#c5d4e8] dark:border-slate-800 bg-[#f4f7fb] dark:bg-[#0f1828] text-[#516680] dark:text-slate-400">
            <tr>
              <th class="px-4 py-2.5 font-bold">تاریخ</th>
              <th class="px-4 py-2.5 font-bold">حساب / منبع</th>
              <th class="px-4 py-2.5 font-bold">دسته‌بندی</th>
              <th class="px-4 py-2.5 font-bold">توضیحات</th>
              <th class="px-4 py-2.5 font-bold text-left">مبلغ</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
            <tr v-for="row in data.searchResults" :key="row.uid" class="hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40">
              <td class="px-4 py-2.5 font-semibold text-[#516680] dark:text-slate-400">{{ toJalali(row.date) }}</td>
              <td class="px-4 py-2.5 font-bold text-[#14335c] dark:text-white">{{ row.accountName }}</td>
              <td class="px-4 py-2.5">
                <span v-if="getCategoryMeta(row.category)" class="rounded-[2px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-[#2c5d9b] dark:text-primary-400">
                  {{ getCategoryMeta(row.category)?.label }}
                </span>
                <span v-else class="text-slate-400">—</span>
              </td>
              <td class="px-4 py-2.5 text-slate-700 dark:text-slate-300">{{ row.description || '—' }}</td>
              <td class="px-4 py-2.5 text-left">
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
        <div class="border-t border-[#d4e0ee] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828] px-4 py-2 text-[11px] font-semibold text-[#516680] dark:text-slate-400">
          نمایش {{ formatNumber(data.searchResults.length) }} نتیجه اخیر منطبق با فیلتر
        </div>
      </div>

      <div v-else class="p-8 text-center text-xs font-semibold text-[#516680] dark:text-slate-400">
        تراکنشی با این مشخصات یافت نشد.
      </div>
    </section>
  </div>
</template>
