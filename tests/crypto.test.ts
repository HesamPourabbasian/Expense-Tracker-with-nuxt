import { describe, expect, it } from 'vitest'
import { calculateCryptoPortfolio } from '../server/utils/crypto'

describe('server/utils/crypto', () => {
  it('computes weighted average cost basis and realized profit correctly', () => {
    const result = calculateCryptoPortfolio([
      { id: 1, symbol: 'BTC', type: 'BUY', quantity: 1, totalValue: 100_000_000, date: new Date('2026-01-01') },
      { id: 2, symbol: 'BTC', type: 'BUY', quantity: 1, totalValue: 200_000_000, date: new Date('2026-01-02') },
      { id: 3, symbol: 'BTC', type: 'SELL', quantity: 1, totalValue: 180_000_000, date: new Date('2026-01-03') }
    ])

    expect(result.valid).toBe(true)
    const btc = result.grouped.get('BTC')!
    expect(btc.quantity).toBeCloseTo(1)
    expect(btc.invested).toBeCloseTo(150_000_000)
    expect(btc.realizedProfit).toBeCloseTo(30_000_000)
  })

  it('flags overselling as invalid', () => {
    const result = calculateCryptoPortfolio([
      { id: 1, symbol: 'ETH', type: 'BUY', quantity: 0.5, totalValue: 50_000_000, date: new Date('2026-01-01') },
      { id: 2, symbol: 'ETH', type: 'SELL', quantity: 1.0, totalValue: 100_000_000, date: new Date('2026-01-02') }
    ])
    expect(result.valid).toBe(false)
  })
})
