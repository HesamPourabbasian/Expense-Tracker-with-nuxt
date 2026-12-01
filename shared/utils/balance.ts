const numberFormatter = new Intl.NumberFormat('fa-IR')

/**
 * Calculates the net cash wallet balance by evaluating income, expense, and balance adjustment records.
 */
export function calculateCashBalance(
  transactions: { type: string; amount: number }[]
): number {
  return transactions.reduce((acc, t) => {
    if (t.type === 'income' || t.type === 'balance') return acc + t.amount
    if (t.type === 'expense') return acc - t.amount
    return acc
  }, 0)
}

/**
 * Formats a default Persian description for balance adjustment entries when none is supplied.
 */
export function formatBalanceAdjustmentDescription(
  targetBalance: number,
  description?: string | null
): string {
  const trimmed = typeof description === 'string' ? description.trim() : ''
  if (trimmed) return trimmed
  return `تنظیم موجودی به ${numberFormatter.format(targetBalance)} ریال`
}
