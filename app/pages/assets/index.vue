<script setup lang="ts">
import moment from 'jalali-moment'
import { PHYSICAL_ASSET_DEFS } from '#shared/utils/physicalAssets'

interface PhysicalAssetRow {
  id: number
  assetKey: string
  name: string
  symbol: string
  assetGroup: string
  quantity: number
  buyPricePerUnit: number
  note: string | null
  date: string
  unitLabel: string
  icon: string
  unitMarketPrice: number
  change24h: number
  trend: 'up' | 'down' | 'neutral'
  cost: number
  marketValue: number
  profit: number
}

interface AssetsResponse {
  items: PhysicalAssetRow[]
  summary: {
    totalCost: number
    totalMarketValue: number
    totalProfit: number
    count: number
  }
  source: string
  stale: boolean
}

const { formatCurrency, formatNumber, toJalali } = useFormat()
const { confirm } = useConfirm()
const toast = useToast()

const { data, status, refresh } = await useFetch<AssetsResponse>('/api/assets')

const showForm = ref(false)
const saving = ref(false)

const form = reactive({
  assetKey: 'geram18',
  quantity: 1,
  buyPricePerUnit: 0,
  date: moment().format('jYYYY/jMM/jDD'),
  note: ''
})

async function handleCreate() {
  if (!form.quantity || form.quantity <= 0 || !form.buyPricePerUnit || form.buyPricePerUnit <= 0) {
    toast.error('مقدار و قیمت خرید معتبر را وارد کنید')
    return
  }

  const parsedDate = moment(form.date, 'jYYYY/jMM/jDD').toDate()
  saving.value = true
  try {
    await $fetch('/api/assets', {
      method: 'POST',
      body: {
        assetKey: form.assetKey,
        quantity: form.quantity,
        buyPricePerUnit: form.buyPricePerUnit,
        date: parsedDate.toISOString(),
        note: form.note || null
      }
    })
    form.note = ''
    showForm.value = false
    await refresh()
    toast.success('دارایی فیزیکی ثبت شد')
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در ثبت دارایی')
  } finally {
    saving.value = false
  }
}

async function handleDelete(id: number) {
  const ok = await confirm({
    title: 'حذف دارایی',
    message: 'آیا از حذف این دارایی طلا/ارز فیزیکی مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!ok) return

  try {
    await $fetch(`/api/assets/${id}`, { method: 'DELETE' })
    await refresh()
    toast.success('دارایی حذف شد')
  } catch (err: any) {
    toast.error(err.data?.statusMessage || 'خطا در حذف دارایی')
  }
}
</script>

<template>
  <div class="page-shell">
    <header class="surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="page-heading">سبد طلا، سکه و ارز فیزیکی</h1>
        <p class="page-kicker">ارزش‌گذاری لحظه‌ای بر اساس نرخ TGJU همراه با محاسبه سود و زیان</p>
      </div>
      <div class="flex items-center gap-2">
        <button @click="refresh()" :disabled="status === 'pending'" class="secondary-button">
          <Icon name="lucide:refresh-cw" class="h-4 w-4" :class="status === 'pending' ? 'animate-spin' : ''" />
          بروزرسانی نرخ
        </button>
        <button @click="showForm = !showForm" class="primary-button">
          <Icon name="lucide:plus" class="h-4 w-4" />
          ثبت دارایی جدید
        </button>
      </div>
    </header>

    <!-- Summary Panel -->
    <section class="classic-panel">
      <div class="classic-panel-header">
        <span>خلاصه سبد طلا، سکه و ارز</span>
        <span class="text-[11px] text-[#d7e6f9]">منبع نرخ: {{ data?.source || 'TGJU' }}</span>
      </div>
      <div class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-3 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
        <div class="bg-gradient-to-b from-[#2f5f9c] to-[#1e4476] dark:from-[#1b3356] dark:to-[#132540] p-4 text-white">
          <p class="text-xs font-bold text-[#dce8f7]">ارزش لحظه‌ای کل</p>
          <p class="money mt-1 text-lg sm:text-xl font-black text-white">{{ formatCurrency(data?.summary.totalMarketValue || 0) }}</p>
        </div>
        <div class="p-4">
          <p class="text-xs font-bold text-[#516680] dark:text-slate-400">بهای خرید ثبت‌شده</p>
          <p class="money mt-1 text-base sm:text-lg font-extrabold text-[#14335c] dark:text-white">{{ formatCurrency(data?.summary.totalCost || 0) }}</p>
        </div>
        <div class="p-4">
          <p class="text-xs font-bold text-[#516680] dark:text-slate-400">سود / زیان خالص</p>
          <p
            class="money mt-1 text-base sm:text-lg font-extrabold"
            :class="(data?.summary.totalProfit || 0) >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'"
          >
            {{ formatCurrency(data?.summary.totalProfit || 0) }}
          </p>
        </div>
      </div>
    </section>

    <!-- Add Asset Form -->
    <section v-if="showForm" class="classic-panel">
      <div class="classic-panel-header">
        <span>افزودن طلا، سکه یا ارز فیزیکی</span>
        <button type="button" @click="showForm = false" class="text-xs text-[#dce8f7] hover:text-white">بستن</button>
      </div>
      <form @submit.prevent="handleCreate" class="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">نوع دارایی</label>
          <select v-model="form.assetKey" class="form-control text-xs font-bold">
            <option v-for="def in PHYSICAL_ASSET_DEFS" :key="def.assetKey" :value="def.assetKey">
              {{ def.name }} ({{ def.unitLabel }})
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">مقدار / تعداد</label>
          <input v-model.number="form.quantity" type="number" step="any" min="0.001" class="form-control font-bold" />
        </div>
        <div>
          <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">قیمت خرید هر واحد (ریال)</label>
          <input v-model.number="form.buyPricePerUnit" type="number" min="1" class="form-control font-bold" />
          <RialTomanHint :amount="form.buyPricePerUnit" />
        </div>
        <div>
          <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">تاریخ خرید (شمسی)</label>
          <input v-model="form.date" type="text" dir="ltr" class="form-control text-right font-bold" />
        </div>
        <div class="sm:col-span-2 lg:col-span-3">
          <input v-model="form.note" type="text" class="form-control text-xs" placeholder="یادداشت اختیاری (مثلاً محل نگهداری)" />
        </div>
        <div class="flex items-center justify-end">
          <button type="submit" :disabled="saving" class="primary-button w-full">
            {{ saving ? 'در حال ثبت...' : 'ذخیره دارایی' }}
          </button>
        </div>
      </form>
    </section>

    <!-- Assets Table -->
    <section v-if="data?.items?.length" class="classic-panel">
      <div class="classic-panel-header">
        <span>فهرست دارایی‌های ثبت‌شده</span>
        <span class="text-[11px] text-[#d7e6f9]">{{ formatNumber(data.items.length) }} ردیف</span>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-right text-xs">
          <thead class="border-b border-[#c5d4e8] dark:border-slate-800 bg-[#f4f7fb] dark:bg-[#0f1828] text-[#516680] dark:text-slate-400">
            <tr>
              <th class="px-4 py-2.5 font-bold">دارایی</th>
              <th class="px-4 py-2.5 font-bold">مقدار</th>
              <th class="px-4 py-2.5 font-bold">نرخ خرید</th>
              <th class="px-4 py-2.5 font-bold">نرخ لحظه‌ای</th>
              <th class="px-4 py-2.5 font-bold">ارزش فعلی</th>
              <th class="px-4 py-2.5 font-bold">سود / زیان</th>
              <th class="px-4 py-2.5 font-bold text-left">عملیات</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
            <tr v-for="item in data.items" :key="item.id" class="hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <Icon
                    :name="item.icon"
                    :mode="item.icon.startsWith('flag:') ? 'svg' : undefined"
                    :class="item.icon.startsWith('flag:') ? 'h-[16px] w-[22px] rounded-[2px] border border-slate-300' : 'h-4 w-4 text-[#2c5d9b]'"
                  />
                  <div>
                    <p class="font-bold text-[#14335c] dark:text-white">{{ item.name }}</p>
                    <p class="text-[10px] text-[#516680] dark:text-slate-400">{{ toJalali(item.date) }}</p>
                  </div>
                </div>
              </td>
              <td class="px-4 py-3 font-bold">{{ formatNumber(item.quantity) }} {{ item.unitLabel }}</td>
              <td class="px-4 py-3 money font-semibold">{{ formatCurrency(item.buyPricePerUnit) }}</td>
              <td class="px-4 py-3 money font-bold text-[#2c5d9b] dark:text-primary-400">
                {{ item.unitMarketPrice ? formatCurrency(item.unitMarketPrice) : '—' }}
              </td>
              <td class="px-4 py-3 money font-extrabold">{{ formatCurrency(item.marketValue) }}</td>
              <td class="px-4 py-3 money font-extrabold" :class="item.profit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'">
                {{ formatCurrency(item.profit) }}
              </td>
              <td class="px-4 py-3 text-left">
                <button @click="handleDelete(item.id)" class="icon-button h-7 w-7 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40" title="حذف">
                  <Icon name="lucide:trash-2" class="h-3.5 w-3.5" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-else class="empty-state">
      <Icon name="lucide:coins" class="h-10 w-10 text-[#2c5d9b] mb-2" />
      <h3 class="font-bold text-[#14335c] dark:text-white">هنوز دارایی طلا یا ارز فیزیکی ثبت نشده است</h3>
      <p class="mt-1 text-xs text-[#516680] dark:text-slate-400">با ثبت طلا، سکه یا ارز، ارزش لحظه‌ای و سود/زیان آن‌ها محاسبه می‌شود.</p>
    </div>
  </div>
</template>
