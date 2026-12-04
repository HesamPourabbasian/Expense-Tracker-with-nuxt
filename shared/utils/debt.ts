export const DEBT_EPSILON = 1e-6

export interface DebtAmountLike {
  amount: number
  paidAmount?: number | null
  status?: string
}

/**
 * Returns the unpaid remaining amount for a debt or receivable.
 */
export function getDebtRemainingAmount(debt: DebtAmountLike): number {
  if (debt.status === 'paid') return 0
  const paid = Math.max(0, debt.paidAmount || 0)
  const remaining = debt.amount - paid
  return remaining <= DEBT_EPSILON ? 0 : remaining
}

/**
 * Computes whether a debt is fully settled or still pending based on paid vs total amount.
 */
export function computeDebtStatus(totalAmount: number, paidAmount: number): 'pending' | 'paid' {
  return totalAmount - paidAmount <= DEBT_EPSILON ? 'paid' : 'pending'
}

/**
 * Returns the settlement progress percentage (0 to 100).
 */
export function getDebtProgressPercent(debt: DebtAmountLike): number {
  if (debt.status === 'paid') return 100
  if (!debt.amount || debt.amount <= 0) return 0
  const paid = Math.max(0, debt.paidAmount || 0)
  return Math.min(100, Math.max(0, Math.round((paid / debt.amount) * 100)))
}

/**
 * Formats the Persian transaction description for a full or partial debt settlement.
 */
export function buildDebtTransactionDescription(
  type: 'I_OWE' | 'OWED_TO_ME',
  person: string,
  isPartial: boolean,
  note?: string | null
): string {
  const baseNote = type === 'I_OWE'
    ? (isPartial ? `پرداخت بخشی از بدهی به ${person}` : `پرداخت بدهی به ${person}`)
    : (isPartial ? `دریافت بخشی از طلب از ${person}` : `دریافت طلب از ${person}`)

  const trimmed = typeof note === 'string' ? note.trim() : ''
  return trimmed ? `${baseNote} (${trimmed})` : baseNote
}
