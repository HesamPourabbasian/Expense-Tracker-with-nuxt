interface TgjuItem {
  p?: string
  h?: string
  l?: string
  dp?: number | string
  dt?: string
}

interface WallexResponse {
  success: boolean
  result?: {
    symbols?: Record<string, {
      stats?: { lastPrice?: string; '24h_ch'?: number }
    }>
  }
}

export interface MarketOverviewItem {
  id: string
  name: string
  symbol: string
  category: 'currency' | 'coin' | 'gold' | 'crypto'
  unit: 'IRR' | 'USD'
  price: number
  high?: number
  low?: number
  change24h: number
  trend: 'up' | 'down' | 'neutral'
  usdApprox?: number
  icon: string
}

export interface MarketOverviewResponse {
  currencies: MarketOverviewItem[]
  goldAndCoins: MarketOverviewItem[]
  cryptos: MarketOverviewItem[]
  updatedAt: string
  sources: {
    fiatGold: string
    crypto: string
  }
  stale: {
    fiatGold: boolean
    crypto: boolean
  }
}

const TGJU_CURRENCY_DEFS = [
  { key: 'price_dollar_rl', id: 'usd', name: 'دلار آمریکا', symbol: 'USD', icon: 'tabler:currency-dollar' },
  { key: 'price_eur', id: 'eur', name: 'یورو', symbol: 'EUR', icon: 'tabler:currency-euro' },
  { key: 'price_gbp', id: 'gbp', name: 'پوند انگلیس', symbol: 'GBP', icon: 'tabler:currency-pound' },
  { key: 'price_aed', id: 'aed', name: 'درهم امارات', symbol: 'AED', icon: 'tabler:currency-riyal' },
  { key: 'price_try', id: 'try', name: 'لیر ترکیه', symbol: 'TRY', icon: 'tabler:currency-lira' },
  { key: 'price_cad', id: 'cad', name: 'دلار کانادا', symbol: 'CAD', icon: 'tabler:currency-dollar' },
  { key: 'price_aud', id: 'aud', name: 'دلار استرالیا', symbol: 'AUD', icon: 'tabler:currency-dollar' },
  { key: 'price_chf', id: 'chf', name: 'فرانک سوئیس', symbol: 'CHF', icon: 'tabler:coin' },
  { key: 'price_cny', id: 'cny', name: 'یوان چین', symbol: 'CNY', icon: 'tabler:currency-yuan' },
  { key: 'price_sar', id: 'sar', name: 'ریال عربستان', symbol: 'SAR', icon: 'tabler:currency-riyal' },
  { key: 'price_rub', id: 'rub', name: 'روبل روسیه', symbol: 'RUB', icon: 'tabler:coin' },
  { key: 'price_kwd', id: 'kwd', name: 'دینار کویت', symbol: 'KWD', icon: 'tabler:coin' },
  { key: 'price_iqd', id: 'iqd', name: 'دینار عراق', symbol: 'IQD', icon: 'tabler:coin' },
  { key: 'price_jpy', id: 'jpy', name: '۱۰۰ ین ژاپن', symbol: 'JPY', icon: 'tabler:currency-yen' }
] as const

const TGJU_GOLD_COIN_DEFS: ReadonlyArray<{
  key: string
  id: string
  name: string
  symbol: string
  category: 'coin' | 'gold'
  unit: 'IRR' | 'USD'
  icon: string
}> = [
  { key: 'sekee', id: 'sekee', name: 'سکه امامی', symbol: 'تمام سکه', category: 'coin', unit: 'IRR', icon: 'tabler:coins' },
  { key: 'sekeb', id: 'sekeb', name: 'سکه بهار آزادی', symbol: 'طرح قدیم', category: 'coin', unit: 'IRR', icon: 'tabler:coins' },
  { key: 'nim', id: 'nim', name: 'نیم‌سکه بهار آزادی', symbol: 'نیم‌سکه', category: 'coin', unit: 'IRR', icon: 'tabler:coin' },
  { key: 'rob', id: 'rob', name: 'ربع‌سکه بهار آزادی', symbol: 'ربع‌سکه', category: 'coin', unit: 'IRR', icon: 'tabler:coin' },
  { key: 'gerami', id: 'gerami', name: 'سکه یک گرمی', symbol: 'گرمی', category: 'coin', unit: 'IRR', icon: 'tabler:coin' },
  { key: 'geram18', id: 'geram18', name: 'طلای ۱۸ عیار', symbol: 'هر گرم', category: 'gold', unit: 'IRR', icon: 'lucide:gem' },
  { key: 'geram24', id: 'geram24', name: 'طلای ۲۴ عیار', symbol: 'هر گرم', category: 'gold', unit: 'IRR', icon: 'lucide:gem' },
  { key: 'mesghal', id: 'mesghal', name: 'مثقال طلا', symbol: 'مظنه', category: 'gold', unit: 'IRR', icon: 'lucide:gem' },
  { key: 'ons', id: 'ons', name: 'انس جهانی طلا', symbol: 'XAU/USD', category: 'gold', unit: 'USD', icon: 'lucide:gem' },
  { key: 'silver', id: 'silver', name: 'انس جهانی نقره', symbol: 'XAG/USD', category: 'gold', unit: 'USD', icon: 'lucide:gem' }
]

const WALLEX_CRYPTO_DEFS = [
  { pair: 'BTCTMN', id: 'btc', name: 'بیت‌کوین', symbol: 'BTC', icon: 'tabler:currency-bitcoin' },
  { pair: 'USDTTMN', id: 'usdt', name: 'تتر', symbol: 'USDT', icon: 'tabler:currency-tether' },
  { pair: 'ETHTMN', id: 'eth', name: 'اتریوم', symbol: 'ETH', icon: 'tabler:currency-ethereum' },
  { pair: 'BNBTMN', id: 'bnb', name: 'بایننس‌کوین', symbol: 'BNB', icon: 'tabler:coin' },
  { pair: 'SOLTMN', id: 'sol', name: 'سولانا', symbol: 'SOL', icon: 'tabler:currency-solana' },
  { pair: 'XRPTMN', id: 'xrp', name: 'ریپل', symbol: 'XRP', icon: 'tabler:currency-ripple' },
  { pair: 'ADATMN', id: 'ada', name: 'کاردانو', symbol: 'ADA', icon: 'tabler:coin' },
  { pair: 'TRXTMN', id: 'trx', name: 'ترون', symbol: 'TRX', icon: 'tabler:coin' },
  { pair: 'DOGETMN', id: 'doge', name: 'دوج‌کوین', symbol: 'DOGE', icon: 'tabler:currency-dogecoin' },
  { pair: 'LTCTMN', id: 'ltc', name: 'لایت‌کوین', symbol: 'LTC', icon: 'mdi:litecoin' },
  { pair: 'SHIBTMN', id: 'shib', name: 'شیبا اینو', symbol: 'SHIB', icon: 'tabler:coin' },
  { pair: 'XAUTTMN', id: 'xaut', name: 'تتر گلد', symbol: 'XAUT', icon: 'lucide:gem' }
] as const

let overviewCache: MarketOverviewResponse | null = null
let overviewCacheExpiresAt = 0

function parseNumeric(raw?: string): number | undefined {
  if (!raw) return undefined
  const num = Number(String(raw).replace(/,/g, ''))
  return Number.isFinite(num) && num > 0 ? num : undefined
}

function parseTgjuEntry(item?: TgjuItem) {
  const price = parseNumeric(item?.p)
  if (!price) return null
  const change24h = Math.abs(Number(item?.dp) || 0)
  const trend: 'up' | 'down' | 'neutral' = item?.dt === 'high' ? 'up' : (item?.dt === 'low' ? 'down' : 'neutral')
  return {
    price,
    high: parseNumeric(item?.h),
    low: parseNumeric(item?.l),
    change24h,
    trend
  }
}

async function fetchTgjuCurrent(): Promise<Record<string, TgjuItem> | null> {
  const hosts = ['call.tgju.org', 'call1.tgju.org', 'call2.tgju.org', 'call3.tgju.org']
  for (const host of hosts) {
    try {
      const response = await $fetch<{ current?: Record<string, TgjuItem> }>(`https://${host}/ajax.json`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 4500,
        retry: 0
      })
      if (response?.current) return response.current
    } catch {
      // Try next mirror
    }
  }
  return null
}

async function fetchWallexSymbols(): Promise<Record<string, { stats?: { lastPrice?: string; '24h_ch'?: number } }> | null> {
  try {
    const response = await $fetch<WallexResponse>('https://api.wallex.ir/v1/markets', {
      timeout: 6000,
      retry: 1
    })
    return response.success && response.result?.symbols ? response.result.symbols : null
  } catch {
    return null
  }
}

export default defineEventHandler(async (event): Promise<MarketOverviewResponse> => {
  const query = getQuery(event)
  const forceRefresh = query.refresh === '1' || query.refresh === 'true'

  if (!forceRefresh && overviewCache && Date.now() < overviewCacheExpiresAt) {
    return overviewCache
  }

  const [tgjuData, wallexData] = await Promise.all([
    fetchTgjuCurrent(),
    fetchWallexSymbols()
  ])

  let currencies: MarketOverviewItem[] = []
  let goldAndCoins: MarketOverviewItem[] = []
  let fiatGoldStale = false

  if (tgjuData) {
    currencies = TGJU_CURRENCY_DEFS.flatMap((def) => {
      const parsed = parseTgjuEntry(tgjuData[def.key])
      if (!parsed) return []
      return [{
        id: def.id,
        name: def.name,
        symbol: def.symbol,
        category: 'currency' as const,
        unit: 'IRR' as const,
        ...parsed,
        icon: def.icon
      }]
    })

    goldAndCoins = TGJU_GOLD_COIN_DEFS.flatMap((def) => {
      const parsed = parseTgjuEntry(tgjuData[def.key])
      if (!parsed) return []
      return [{
        id: def.id,
        name: def.name,
        symbol: def.symbol,
        category: def.category,
        unit: def.unit,
        ...parsed,
        icon: def.icon
      }]
    })
  } else if (overviewCache) {
    currencies = overviewCache.currencies
    goldAndCoins = overviewCache.goldAndCoins
    fiatGoldStale = true
  } else {
    fiatGoldStale = true
  }

  const usdIrr = currencies.find(c => c.id === 'usd')?.price || 0

  let cryptos: MarketOverviewItem[] = []
  let cryptoStale = false

  if (wallexData) {
    cryptos = WALLEX_CRYPTO_DEFS.flatMap((def) => {
      const stats = wallexData[def.pair]?.stats
      const tomanPrice = Number(stats?.lastPrice)
      if (!Number.isFinite(tomanPrice) || tomanPrice <= 0) return []
      const price = tomanPrice * 10
      const rawCh = Number(stats?.['24h_ch']) || 0
      const trend: 'up' | 'down' | 'neutral' = rawCh > 0 ? 'up' : (rawCh < 0 ? 'down' : 'neutral')
      return [{
        id: def.id,
        name: def.name,
        symbol: def.symbol,
        category: 'crypto' as const,
        unit: 'IRR' as const,
        price,
        change24h: Math.abs(rawCh),
        trend,
        usdApprox: usdIrr > 0 ? price / usdIrr : undefined,
        icon: def.icon
      }]
    })
  } else if (overviewCache?.cryptos?.length) {
    cryptos = overviewCache.cryptos
    cryptoStale = true
  } else {
    cryptoStale = true
  }

  overviewCache = {
    currencies,
    goldAndCoins,
    cryptos,
    updatedAt: new Date().toISOString(),
    sources: {
      fiatGold: 'TGJU',
      crypto: 'Wallex'
    },
    stale: {
      fiatGold: fiatGoldStale,
      crypto: cryptoStale
    }
  }
  overviewCacheExpiresAt = Date.now() + 60_000

  return overviewCache
})
