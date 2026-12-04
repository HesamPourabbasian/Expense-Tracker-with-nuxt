import { describe, expect, it } from 'vitest'
import {
  buildDebtTransactionDescription,
  computeDebtStatus,
  getDebtProgressPercent,
  getDebtRemainingAmount
} from '../shared/utils/debt'

describe('shared/utils/debt', () => {
  it('computes remaining amount for partial payments (30M - 5M = 25M)', () => {
    const debt = {
      amount: 300_000_000,
      paidAmount: 50_000_000,
      status: 'pending'
    }
    expect(getDebtRemainingAmount(debt)).toBe(250_000_000)
    expect(computeDebtStatus(300_000_000, 50_000_000)).toBe('pending')
    expect(getDebtProgressPercent(debt)).toBe(17)
  })

  it('marks debt as paid when paidAmount reaches total amount', () => {
    expect(computeDebtStatus(300_000_000, 300_000_000)).toBe('paid')
    expect(getDebtRemainingAmount({ amount: 300_000_000, paidAmount: 300_000_000, status: 'paid' })).toBe(0)
    expect(getDebtProgressPercent({ amount: 300_000_000, paidAmount: 300_000_000, status: 'paid' })).toBe(100)
  })

  it('clamps remaining amount to zero when paidAmount matches within epsilon', () => {
    expect(getDebtRemainingAmount({ amount: 100, paidAmount: 100 - 1e-9, status: 'pending' })).toBe(0)
    expect(computeDebtStatus(100, 100 - 1e-9)).toBe('paid')
  })

  it('builds partial and full Persian descriptions for both debt types', () => {
    expect(buildDebtTransactionDescription('OWED_TO_ME', 'علی', true, 'قسط اول'))
      .toBe('دریافت بخشی از طلب از علی (قسط اول)')
    expect(buildDebtTransactionDescription('I_OWE', 'رضا', false, null))
      .toBe('پرداخت بدهی به رضا')
  })
})
