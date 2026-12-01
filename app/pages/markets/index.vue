<script setup lang="ts">
import type { MarketOverviewItem, MarketOverviewResponse } from '~/types'

const { formatNumber } = useFormat()
const toast = useToast()

const activeTab = ref<'all' | 'currency' | 'gold' | 'crypto'>('all')
const searchQuery = ref('')
const refreshing = ref(false)

const converterAmount = ref<number>(1)
const converterItemId = ref<string>('usd')

const { data, status, refresh } = await useFetch<MarketOverviewResponse>('/api/market/overview')

const updatedTimeLabel = computed(() => {
  if (!data.value?.updatedAt) return ''
  return new Intl.DateTimeFormat('fa-IR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).format(new Date(data.value.updatedAt))
})

const allIrrItems = computed(() => {
  if (!data.value) return []
  return [
    ...data.value.currencies,
    ...data.value.goldAndCoins.filter(item => item.unit === 'IRR'),
    ...data.value.cryptos
  ]
})

const selectedConverterItem = computed(() =>
  allIrrItems.value.find(item => item.id === converterItemId.value) || allIrrItems.value[0] || null
)

const convertedRialTotal = computed(() => {
  const item = selectedConverterItem.value
  const qty = Number(converterAmount.value)
  if (!item || !Number.isFinite(qty) || qty <= 0) return 0
  const divisor = item.id === 'jpy' ? 100 : 1
  return Math.round((qty / divisor) * item.price)
})

function filterList(items: MarketOverviewItem[]): MarketOverviewItem[] {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return items
  return items.filter(item =>
    item.name.toLowerCase().includes(q) ||
    item.symbol.toLowerCase().includes(q)
  )
}

const sections = computed(() => {
  if (!data.value) return []
  const list = [
    {
      key: 'currency' as const,
      title: 'نرخ ارزهای معتبر',
      source: data.value.sources.fiatGold,
      stale: data.value.stale.fiatGold,
      items: filterList(data.value.currencies)
    },
    {
      key: 'gold' as const,
      title: 'انواع سکه و طلا',
      source: data.value.sources.fiatGold,
      stale: data.value.stale.fiatGold,
      items: filterList(data.value.goldAndCoins)
    },
    {
      key: 'crypto' as const,
      title: 'بازار ارزهای دیجیتال',
      source: data.value.sources.crypto,
      stale: data.value.stale.crypto,
      items: filterList(data.value.cryptos)
    }
  ]

  return list.filter(section =>
    (activeTab.value === 'all' || activeTab.value === section.key) &&
    section.items.length > 0
  )
})

function formatItemPrice(item: MarketOverviewItem, value = item.price): string {
  if (item.unit === 'USD') {
    return `$${new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`
  }
  return `${formatNumber(Math.round(value))} ریال`
}

function formatUsdApprox(value?: number): string {
  if (!value || !Number.isFinite(value)) return ''
  const decimals = value >= 100 ? 0 : value >= 1 ? 2 : 4
  return `$${new Intl.NumberFormat('en-US', { maximumFractionDigits: decimals }).format(value)}`
}

async function handleForceRefresh() {
  refreshing.value = true
  try {
    const fresh = await $fetch<MarketOverviewResponse>('/api/market/overview', {
      query: { refresh: '1' }
    })
    data.value = fresh
    toast.success('نرخ‌های بازار به‌روزرسانی شد')
  } catch {
    await refresh()
    toast.error('خطا در دریافت نرخ‌های لحظه‌ای')
  } finally {
    refreshing.value = false
  }
}
</script>

<template>
  <div class="page-shell">
    <!-- Header Toolbar -->
    <header class="surface flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="page-heading">نرخ لحظه‌ای ارز، سکه، طلا و رمزارز</h1>
        <p class="page-kicker">
          به‌روزرسانی خودکار از منابع بازار ایران
          <span v-if="updatedTimeLabel"> · آخرین دریافت: {{ updatedTimeLabel }}</span>
        </p>
      </div>
      <button
        @click="handleForceRefresh"
        :disabled="refreshing || status === 'pending'"
        class="primary-button w-full sm:w-auto"
      >
        <Icon name="lucide:refresh-cw" class="h-4 w-4" :class="refreshing || status === 'pending' ? 'animate-spin' : ''" />
        به‌روزرسانی لحظه‌ای
      </button>
    </header>

    <!-- Live Converter Panel -->
    <section v-if="allIrrItems.length" class="classic-panel">
      <div class="classic-panel-header">
        <span>محاسبه‌گر سریع تبدیل نرخ به ریال</span>
        <span class="text-[11px] text-[#d7e6f9]">بر اساس آخرین قیمت</span>
      </div>
      <div class="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-3 sm:items-end">
        <div>
          <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">تعداد / مقدار</label>
          <input
            v-model.number="converterAmount"
            type="number"
            min="0"
            step="any"
            class="form-control font-bold"
            placeholder="1"
          />
        </div>
        <div>
          <label class="mb-1 block text-xs font-bold text-[#14335c] dark:text-slate-300">انتخاب ارز، سکه، طلا یا رمزارز</label>
          <select v-model="converterItemId" class="form-control font-bold">
            <option v-for="item in allIrrItems" :key="item.id" :value="item.id" class="dark:bg-slate-900">
              {{ item.name }} ({{ item.symbol }})
            </option>
          </select>
        </div>
        <div class="rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-[#f4f8fd] dark:bg-slate-900 px-3 py-2">
          <p class="text-[11px] font-bold text-[#516680] dark:text-slate-400">معادل به ریال ایران:</p>
          <p class="money mt-0.5 text-base font-black text-[#14335c] dark:text-white">
            {{ formatNumber(convertedRialTotal) }} ریال
          </p>
          <RialTomanHint :amount="convertedRialTotal" />
        </div>
      </div>
    </section>

    <!-- Category Tabs & Search -->
    <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div class="segmented">
        <button @click="activeTab = 'all'" :class="activeTab === 'all' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">همه بخش‌ها</button>
        <button @click="activeTab = 'currency'" :class="activeTab === 'currency' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">ارزها</button>
        <button @click="activeTab = 'gold'" :class="activeTab === 'gold' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">سکه و طلا</button>
        <button @click="activeTab = 'crypto'" :class="activeTab === 'crypto' ? 'bg-[#2c5d9b] text-white shadow-xs font-bold' : 'text-[#395577] dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800'">ارز دیجیتال</button>
      </div>

      <div class="relative w-full sm:w-72">
        <Icon name="lucide:search" class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          v-model="searchQuery"
          type="text"
          class="form-control pr-9 text-xs"
          placeholder="جستجو در نام یا نماد..."
        />
      </div>
    </div>

    <div v-if="status === 'pending' && !data" class="empty-state">
      <Icon name="line-md:loading-twotone-loop" class="mx-auto h-10 w-10 text-primary-600" />
      <p class="mt-2 text-sm font-medium text-slate-500 dark:text-slate-400">در حال دریافت قیمت‌های لحظه‌ای بازار...</p>
    </div>

    <div v-else-if="sections.length" class="space-y-4">
      <section v-for="section in sections" :key="section.key" class="classic-panel">
        <div class="classic-panel-header">
          <div class="flex items-center gap-2">
            <span>{{ section.title }}</span>
            <span class="rounded-[2px] bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#e2eefb]">
              {{ section.items.length }} مورد
            </span>
          </div>
          <span class="text-[11px] text-[#d7e6f9]">
            منبع: {{ section.source }}<template v-if="section.stale"> (ذخیره‌شده)</template>
          </span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-right text-xs">
            <thead class="border-b border-[#c5d4e8] dark:border-slate-800 bg-[#f4f7fb] dark:bg-[#0f1828] text-[#516680] dark:text-slate-400">
              <tr>
                <th class="px-4 py-2.5 font-bold">عنوان / نماد</th>
                <th class="px-4 py-2.5 font-bold">قیمت لحظه‌ای</th>
                <th class="hidden sm:table-cell px-4 py-2.5 font-bold">بیشترین / کمترین روز یا معادل</th>
                <th class="px-4 py-2.5 font-bold text-left">تغییر ۲۴ ساعته</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
              <tr
                v-for="item in section.items"
                :key="item.id"
                class="hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40 transition-colors"
              >
                <td class="px-4 py-3">
                  <div class="flex items-center gap-2.5">
                    <div
                      class="flex h-8 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400"
                    >
                      <Icon
                        :name="item.icon"
                        :mode="item.icon.startsWith('flag:') ? 'svg' : undefined"
                        :class="item.icon.startsWith('flag:')
                          ? 'h-[18px] w-[25px] rounded-[2px] border border-slate-300/80 dark:border-slate-600/80 shadow-2xs'
                          : 'h-4 w-4'"
                      />
                    </div>
                    <div class="min-w-0">
                      <div class="flex items-center gap-1.5">
                        <span class="font-bold text-[#14335c] dark:text-white">{{ item.name }}</span>
                        <span
                          v-if="item.category === 'coin' || item.category === 'gold'"
                          class="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-bold"
                          :class="item.category === 'coin'
                            ? 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300'
                            : 'border-yellow-300 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/50 text-yellow-800 dark:text-yellow-300'"
                        >
                          {{ item.category === 'coin' ? 'سکه' : 'طلا' }}
                        </span>
                      </div>
                      <span class="text-[11px] font-semibold text-[#516680] dark:text-slate-400">{{ item.symbol }}</span>
                    </div>
                  </div>
                </td>

                <td class="px-4 py-3">
                  <span class="money text-sm font-extrabold text-slate-900 dark:text-white">
                    {{ formatItemPrice(item) }}
                  </span>
                </td>

                <td class="hidden sm:table-cell px-4 py-3 text-[11px] font-semibold text-[#516680] dark:text-slate-400">
                  <template v-if="item.high || item.low">
                    <span>بالا: <bdi class="money text-emerald-700 dark:text-emerald-400">{{ item.high ? formatItemPrice(item, item.high) : '-' }}</bdi></span>
                    <span class="mx-1.5 text-slate-300 dark:text-slate-700">|</span>
                    <span>پایین: <bdi class="money text-rose-700 dark:text-rose-400">{{ item.low ? formatItemPrice(item, item.low) : '-' }}</bdi></span>
                  </template>
                  <template v-else-if="item.usdApprox">
                    <span>معادل دلاری: <bdi class="money font-bold text-slate-700 dark:text-slate-300">{{ formatUsdApprox(item.usdApprox) }}</bdi></span>
                  </template>
                  <span v-else>—</span>
                </td>

                <td class="px-4 py-3 text-left">
                  <span
                    class="inline-flex items-center gap-0.5 rounded-[2px] border px-2 py-0.5 text-[11px] font-bold"
                    :class="item.trend === 'up'
                      ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                      : (item.trend === 'down'
                        ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400'
                        : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400')"
                  >
                    <Icon
                      v-if="item.trend !== 'neutral'"
                      :name="item.trend === 'up' ? 'lucide:trending-up' : 'lucide:trending-down'"
                      class="h-3 w-3"
                    />
                    <bdi class="money">{{ item.change24h.toFixed(2) }}%</bdi>
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>

    <div v-else class="empty-state">
      <div class="mb-3 flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#b6c7dc] bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b]">
        <Icon name="lucide:search" class="h-6 w-6" />
      </div>
      <h3 class="font-bold text-[#14335c] dark:text-slate-200">موردی یافت نشد</h3>
      <p class="mt-1 text-xs text-[#516680] dark:text-slate-400">عبارت جستجو یا دسته‌بندی انتخاب‌شده را تغییر دهید.</p>
    </div>
  </div>
</template>
