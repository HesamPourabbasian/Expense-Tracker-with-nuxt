export interface TgjuItem {
  p?: string
  h?: string
  l?: string
  dp?: number | string
  dt?: string
}

export interface ParsedTgjuEntry {
  price: number
  high?: number
  low?: number
  change24h: number
  trend: 'up' | 'down' | 'neutral'
}

export interface TgjuCryptoDef {
  id: string
  symbol: string
  name: string
  icon: string
  irrKey?: string
  usdKey?: string
  preferUsdConversion?: boolean
}

export interface ResolvedTgjuCrypto {
  id: string
  symbol: string
  name: string
  icon: string
  price: number
  high?: number
  low?: number
  change24h: number
  signedChange24h: number
  trend: 'up' | 'down' | 'neutral'
  usdApprox?: number
}

export const TGJU_CRYPTO_DEFS: ReadonlyArray<TgjuCryptoDef> = [
  { id: 'btc', symbol: 'BTC', name: 'بیت‌کوین', icon: 'tabler:currency-bitcoin', irrKey: 'crypto-bitcoin-irr', usdKey: 'crypto-bitcoin' },
  { id: 'usdt', symbol: 'USDT', name: 'تتر', icon: 'tabler:currency-tether', irrKey: 'crypto-tether-irr', usdKey: 'crypto-tether' },
  { id: 'eth', symbol: 'ETH', name: 'اتریوم', icon: 'tabler:currency-ethereum', irrKey: 'crypto-ethereum-irr', usdKey: 'crypto-ethereum' },
  { id: 'bnb', symbol: 'BNB', name: 'بایننس‌کوین', icon: 'tabler:coin', irrKey: 'crypto-binance-coin-irr', usdKey: 'crypto-binance-coin' },
  { id: 'sol', symbol: 'SOL', name: 'سولانا', icon: 'tabler:currency-solana', irrKey: 'crypto-solana-irr', usdKey: 'crypto-solana' },
  { id: 'xrp', symbol: 'XRP', name: 'ریپل', icon: 'tabler:currency-ripple', irrKey: 'crypto-ripple-irr', usdKey: 'crypto-ripple' },
  { id: 'ada', symbol: 'ADA', name: 'کاردانو', icon: 'tabler:coin', irrKey: 'crypto-cardano-irr', usdKey: 'crypto-cardano' },
  { id: 'trx', symbol: 'TRX', name: 'ترون', icon: 'tabler:coin', irrKey: 'crypto-tron-irr', usdKey: 'crypto-tron' },
  { id: 'doge', symbol: 'DOGE', name: 'دوج‌کوین', icon: 'tabler:currency-dogecoin', irrKey: 'crypto-dogecoin-irr', usdKey: 'crypto-dogecoin' },
  { id: 'ltc', symbol: 'LTC', name: 'لایت‌کوین', icon: 'mdi:litecoin', irrKey: 'crypto-litecoin-irr', usdKey: 'crypto-litecoin' },
  { id: 'shib', symbol: 'SHIB', name: 'شیبا اینو', icon: 'tabler:coin', irrKey: 'crypto-shiba-inu-irr', usdKey: 'crypto-shiba-inu', preferUsdConversion: true },
  { id: 'xaut', symbol: 'XAUT', name: 'تتر گلد', icon: 'lucide:gem', usdKey: 'tether_gold_xaut', preferUsdConversion: true }
]

const TGJU_HOSTS = ['call.tgju.org', 'call1.tgju.org', 'call2.tgju.org', 'call3.tgju.org']

let cachedRawCurrent: Record<string, TgjuItem> | null = null
let cachedRawExpiresAt = 0

export function parseTgjuNumeric(raw?: string): number | undefined {
  if (!raw) return undefined
  const num = Number(String(raw).replace(/,/g, ''))
  return Number.isFinite(num) && num > 0 ? num : undefined
}

export function parseTgjuEntry(item?: TgjuItem): ParsedTgjuEntry | null {
  const price = parseTgjuNumeric(item?.p)
  if (!price) return null
  const change24h = Math.abs(Number(item?.dp) || 0)
  const trend: 'up' | 'down' | 'neutral' = item?.dt === 'high' ? 'up' : (item?.dt === 'low' ? 'down' : 'neutral')
  return {
    price,
    high: parseTgjuNumeric(item?.h),
    low: parseTgjuNumeric(item?.l),
    change24h,
    trend
  }
}

export async function fetchTgjuCurrent(forceRefresh = false): Promise<Record<string, TgjuItem> | null> {
  if (!forceRefresh && cachedRawCurrent && Date.now() < cachedRawExpiresAt) {
    return cachedRawCurrent
  }

  for (const host of TGJU_HOSTS) {
    try {
      const response = await $fetch<{ current?: Record<string, TgjuItem> }>(`https://${host}/ajax.json`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        timeout: 4500,
        retry: 0
      })
      if (response?.current) {
        cachedRawCurrent = response.current
        cachedRawExpiresAt = Date.now() + 45_000
        return cachedRawCurrent
      }
    } catch {
      // Try next mirror
    }
  }

  return null
}

export function resolveTgjuCryptos(
  tgjuData: Record<string, TgjuItem>,
  fallbackUsdIrr = 0
): ResolvedTgjuCrypto[] {
  const tetherIrr = parseTgjuNumeric(tgjuData['crypto-tether-irr']?.p)
  const dollarIrr = parseTgjuNumeric(tgjuData.price_dollar_rl?.p)
  const conversionRate = tetherIrr || dollarIrr || fallbackUsdIrr

  const results: ResolvedTgjuCrypto[] = []

  for (const def of TGJU_CRYPTO_DEFS) {
    const irrEntry = def.irrKey ? parseTgjuEntry(tgjuData[def.irrKey]) : null
    const usdEntry = def.usdKey ? parseTgjuEntry(tgjuData[def.usdKey]) : null

    const convertedIrr = usdEntry && conversionRate > 0 ? Math.round(usdEntry.price * conversionRate) : 0
    const price = def.preferUsdConversion
      ? (convertedIrr || irrEntry?.price || 0)
      : (irrEntry?.price || convertedIrr || 0)

    if (!price) continue

    const meta = usdEntry ?? irrEntry
    const trend = meta?.trend || 'neutral'
    const change24h = meta?.change24h || 0
    const signedChange24h = trend === 'down' ? -change24h : change24h

    results.push({
      id: def.id,
      symbol: def.symbol,
      name: def.name,
      icon: def.icon,
      price,
      high: irrEntry?.high,
      low: irrEntry?.low,
      change24h,
      signedChange24h,
      trend,
      usdApprox: usdEntry?.price || (conversionRate > 0 ? price / conversionRate : undefined)
    })
  }

  return results
}
