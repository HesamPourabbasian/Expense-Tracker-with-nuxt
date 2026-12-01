import { fetchTgjuCurrent, parseTgjuEntry, resolveTgjuCryptos } from '~~/server/utils/tgju'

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
  { key: 'price_dollar_rl', id: 'usd', name: 'دلار آمریکا', symbol: 'USD', icon: 'flag:usd' },
  { key: 'price_eur', id: 'eur', name: 'یورو', symbol: 'EUR', icon: 'flag:eur' },
  { key: 'price_gbp', id: 'gbp', name: 'پوند انگلیس', symbol: 'GBP', icon: 'flag:gbp' },
  { key: 'price_aed', id: 'aed', name: 'درهم امارات', symbol: 'AED', icon: 'flag:aed' },
  { key: 'price_try', id: 'try', name: 'لیر ترکیه', symbol: 'TRY', icon: 'flag:try' },
  { key: 'price_cad', id: 'cad', name: 'دلار کانادا', symbol: 'CAD', icon: 'flag:cad' },
  { key: 'price_aud', id: 'aud', name: 'دلار استرالیا', symbol: 'AUD', icon: 'flag:aud' },
  { key: 'price_chf', id: 'chf', name: 'فرانک سوئیس', symbol: 'CHF', icon: 'flag:chf' },
  { key: 'price_cny', id: 'cny', name: 'یوان چین', symbol: 'CNY', icon: 'flag:cny' },
  { key: 'price_sar', id: 'sar', name: 'ریال عربستان', symbol: 'SAR', icon: 'flag:sar' },
  { key: 'price_rub', id: 'rub', name: 'روبل روسیه', symbol: 'RUB', icon: 'flag:rub' },
  { key: 'price_kwd', id: 'kwd', name: 'دینار کویت', symbol: 'KWD', icon: 'flag:kwd' },
  { key: 'price_iqd', id: 'iqd', name: 'دینار عراق', symbol: 'IQD', icon: 'flag:iqd' },
  { key: 'price_jpy', id: 'jpy', name: '۱۰۰ ین ژاپن', symbol: 'JPY', icon: 'flag:jpy' }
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
  { key: 'nim', id: 'nim', name: 'نیم‌سکه بهار آزادی', symbol: 'نیم‌سکه', category: 'coin', unit: 'IRR', icon: 'tabler:coins' },
  { key: 'rob', id: 'rob', name: 'ربع‌سکه بهار آزادی', symbol: 'ربع‌سکه', category: 'coin', unit: 'IRR', icon: 'tabler:coins' },
  { key: 'gerami', id: 'gerami', name: 'سکه یک گرمی', symbol: 'گرمی', category: 'coin', unit: 'IRR', icon: 'tabler:coins' },
  { key: 'geram18', id: 'geram18', name: 'طلای ۱۸ عیار', symbol: 'هر گرم', category: 'gold', unit: 'IRR', icon: 'lucide:gem' },
  { key: 'geram24', id: 'geram24', name: 'طلای ۲۴ عیار', symbol: 'هر گرم', category: 'gold', unit: 'IRR', icon: 'lucide:gem' },
  { key: 'mesghal', id: 'mesghal', name: 'مثقال طلا', symbol: 'مظنه', category: 'gold', unit: 'IRR', icon: 'lucide:gem' },
  { key: 'ons', id: 'ons', name: 'انس جهانی طلا', symbol: 'XAU/USD', category: 'gold', unit: 'USD', icon: 'lucide:gem' },
  { key: 'silver', id: 'silver', name: 'انس جهانی نقره', symbol: 'XAG/USD', category: 'gold', unit: 'USD', icon: 'lucide:gem' }
]

let overviewCache: MarketOverviewResponse | null = null
let overviewCacheExpiresAt = 0

export default defineEventHandler(async (event): Promise<MarketOverviewResponse> => {
  const query = getQuery(event)
  const forceRefresh = query.refresh === '1' || query.refresh === 'true'

  if (!forceRefresh && overviewCache && Date.now() < overviewCacheExpiresAt) {
    return overviewCache
  }

  const tgjuData = await fetchTgjuCurrent(forceRefresh)

  let currencies: MarketOverviewItem[] = []
  let goldAndCoins: MarketOverviewItem[] = []
  let cryptos: MarketOverviewItem[] = []
  let fiatGoldStale = false
  let cryptoStale = false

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

    const usdIrr = currencies.find(c => c.id === 'usd')?.price || 0
    cryptos = resolveTgjuCryptos(tgjuData, usdIrr).map(item => ({
      id: item.id,
      name: item.name,
      symbol: item.symbol,
      category: 'crypto' as const,
      unit: 'IRR' as const,
      price: item.price,
      high: item.high,
      low: item.low,
      change24h: item.change24h,
      trend: item.trend,
      usdApprox: item.usdApprox,
      icon: item.icon
    }))
  } else if (overviewCache) {
    currencies = overviewCache.currencies
    goldAndCoins = overviewCache.goldAndCoins
    cryptos = overviewCache.cryptos
    fiatGoldStale = true
    cryptoStale = true
  } else {
    fiatGoldStale = true
    cryptoStale = true
  }

  overviewCache = {
    currencies,
    goldAndCoins,
    cryptos,
    updatedAt: new Date().toISOString(),
    sources: {
      fiatGold: 'TGJU',
      crypto: 'TGJU'
    },
    stale: {
      fiatGold: fiatGoldStale,
      crypto: cryptoStale
    }
  }
  overviewCacheExpiresAt = Date.now() + 60_000

  return overviewCache
})
