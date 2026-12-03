import { describe, expect, it } from 'vitest'
import { calculateCashBalance, formatBalanceAdjustmentDescription } from '../shared/utils/balance'

describe('shared/utils/balance', () => {
  it('calculates net cash balance across income, expense, and balance adjustments', () => {
    const balance = calculateCashBalance([
      { type: 'income', amount: 500_000 },
      { type: 'expense', amount: 120_000 },
      { type: 'balance', amount: -30_000 },
      { type: 'balance', amount: 50_000 }
    ])
    expect(balance).toBe(400_000)
  })

  it('formats default Persian description when none is provided', () => {
    expect(formatBalanceAdjustmentDescription(1_500_000, '')).toContain('ریال')
    expect(formatBalanceAdjustmentDescription(1_500_000, 'اصلاح دستی')).toBe('اصلاح دستی')
  })
})
