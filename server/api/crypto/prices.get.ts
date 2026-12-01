import { fetchTgjuCurrent, resolveTgjuCryptos } from '~~/server/utils/tgju'

const PORTFOLIO_SYMBOLS = new Set(['BTC', 'USDT', 'ETH', 'SOL', 'LTC', 'DOGE'])

interface PriceResponse {
  prices: Record<string, { price: number; change24h: number }>
  unit: 'IRR'
  source: string
  updatedAt: string
  stale: boolean
}

let cache: PriceResponse | null = null
let cacheExpiresAt = 0

export default defineEventHandler(async () => {
  if (cache && Date.now() < cacheExpiresAt) return cache

  try {
    const tgjuData = await fetchTgjuCurrent()
    if (!tgjuData) throw new Error('Invalid TGJU response')

    const resolved = resolveTgjuCryptos(tgjuData)
    const prices: PriceResponse['prices'] = {}
    for (const item of resolved) {
      if (PORTFOLIO_SYMBOLS.has(item.symbol)) {
        prices[item.symbol] = {
          price: item.price,
          change24h: item.signedChange24h
        }
      }
    }

    if (!Object.keys(prices).length) throw new Error('No market prices returned')
    cache = { prices, unit: 'IRR', source: 'TGJU', updatedAt: new Date().toISOString(), stale: false }
    cacheExpiresAt = Date.now() + 60_000
    return cache
  } catch {
    if (cache) return { ...cache, stale: true }
    throw createError({ statusCode: 502, statusMessage: 'Live crypto prices are temporarily unavailable' })
  }
})
