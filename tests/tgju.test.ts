import { describe, expect, it } from 'vitest'
import { parseTgjuEntry, parseTgjuNumeric, resolveTgjuCryptos } from '../server/utils/tgju'

describe('server/utils/tgju', () => {
  it('parses comma-formatted TGJU numeric values safely', () => {
    expect(parseTgjuNumeric('2,950,210')).toBe(2_950_210)
    expect(parseTgjuNumeric('')).toBeUndefined()
    expect(parseTgjuNumeric('invalid')).toBeUndefined()
  })

  it('resolves TGJU crypto prices and converts USD-denominated tokens accurately', () => {
    const items = resolveTgjuCryptos({
      'crypto-tether-irr': { p: '2,970,000', dp: 0, dt: '' },
      'crypto-bitcoin-irr': { p: '178,000,000,000', dp: 1.5, dt: 'low' },
      'tether_gold_xaut': { p: '3,600', dp: 0.5, dt: 'high' }
    })

    const btc = items.find(i => i.symbol === 'BTC')
    const xaut = items.find(i => i.symbol === 'XAUT')

    expect(btc?.price).toBe(178_000_000_000)
    expect(btc?.signedChange24h).toBe(-1.5)
    expect(xaut?.price).toBe(3_600 * 2_970_000)
    expect(xaut?.signedChange24h).toBe(0.5)
  })

  it('parses entry high/low and trend', () => {
    const entry = parseTgjuEntry({ p: '100,000', h: '105,000', l: '95,000', dp: '2.5', dt: 'high' })
    expect(entry).toEqual({
      price: 100_000,
      high: 105_000,
      low: 95_000,
      change24h: 2.5,
      trend: 'up'
    })
  })
})
