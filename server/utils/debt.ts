import type { Prisma } from '@prisma/client'
import {
  DEBT_EPSILON,
  buildDebtTransactionDescription,
  computeDebtStatus
} from '#shared/utils/debt'

export type DebtPaymentMethod = 'bank' | 'cash' | 'none'

export const DEBT_WITH_PAYMENTS_INCLUDE = {
  bankAccount: {
    select: { id: true, name: true, icon: true }
  },
  payments: {
    include: {
      bankAccount: {
        select: { id: true, name: true, icon: true }
      }
    },
    orderBy: [{ paymentDate: 'desc' as const }, { id: 'desc' as const }]
  }
}

/**
 * Recomputes a debt's paidAmount, status, and latest settlement metadata from its DebtPayment rows.
 */
export async function syncDebtSummaryFromPayments(
  tx: Prisma.TransactionClient,
  debtId: number,
  userId: number
) {
  const debt = await tx.debt.findUnique({
    where: { id: debtId },
    include: {
      payments: {
        orderBy: [{ paymentDate: 'desc' }, { id: 'desc' }]
      }
    }
  })

  if (!debt || debt.userId !== userId) {
    throw createError({ statusCode: 404, statusMessage: 'Debt not found' })
  }

  const rawPaid = debt.payments.reduce((sum, p) => sum + p.amount, 0)
  const nextStatus = computeDebtStatus(debt.amount, rawPaid)
  const paidAmount = nextStatus === 'paid' ? debt.amount : rawPaid
  const latestPayment = debt.payments[0] || null
  const singlePaid = nextStatus === 'paid' && debt.payments.length === 1 && latestPayment

  return await tx.debt.update({
    where: { id: debtId },
    data: {
      paidAmount,
      status: nextStatus,
      paymentDate: nextStatus === 'paid'
        ? (latestPayment?.paymentDate || debt.paymentDate || debt.date)
        : (latestPayment?.paymentDate || null),
      bankAccountId: singlePaid ? singlePaid.bankAccountId : null,
      isCash: singlePaid ? singlePaid.isCash : false,
      transactionId: singlePaid ? singlePaid.transactionId : null,
      cashTransactionId: singlePaid ? singlePaid.cashTransactionId : null
    },
    include: DEBT_WITH_PAYMENTS_INCLUDE
  })
}

export interface CreateDebtPaymentParams {
  userId: number
  debt: {
    id: number
    person: string
    type: string
    amount: number
    description: string | null
  }
  amount: number
  paymentMethod: DebtPaymentMethod
  bankAccountId?: number | null
  paymentDate: Date
  note?: string | null
  txDescription?: string | null
  isPartial: boolean
}

/**
 * Creates a DebtPayment record and its optional linked bank/cash transaction inside an active DB transaction.
 */
export async function createDebtPaymentRecord(
  tx: Prisma.TransactionClient,
  params: CreateDebtPaymentParams
) {
  const { userId, debt, amount, paymentMethod, bankAccountId, paymentDate, note, txDescription, isPartial } = params
  const debtType = debt.type === 'I_OWE' ? 'I_OWE' : 'OWED_TO_ME'
  const txType = debtType === 'I_OWE' ? 'expense' : 'income'
  const resolvedTxDescription = txDescription?.trim()
    ? txDescription.trim()
    : buildDebtTransactionDescription(debtType, debt.person, isPartial, note ?? debt.description)

  let targetBankAccountId: number | null = null
  let createdTransactionId: number | null = null
  let createdCashTransactionId: number | null = null

  if (paymentMethod === 'bank') {
    if (!bankAccountId || !Number.isInteger(bankAccountId) || bankAccountId <= 0) {
      throw createError({ statusCode: 400, statusMessage: 'لطفاً حساب بانکی معتبر را انتخاب کنید' })
    }
    const account = await tx.bankAccount.findUnique({ where: { id: bankAccountId } })
    if (!account || account.userId !== userId) {
      throw createError({ statusCode: 404, statusMessage: 'حساب بانکی یافت نشد' })
    }

    const newTx = await tx.transaction.create({
      data: {
        userId,
        bankAccountId,
        type: txType,
        amount,
        description: resolvedTxDescription,
        date: paymentDate
      }
    })
    targetBankAccountId = bankAccountId
    createdTransactionId = newTx.id
  } else if (paymentMethod === 'cash') {
    const newCashTx = await tx.cashTransaction.create({
      data: {
        userId,
        type: txType,
        amount,
        description: resolvedTxDescription,
        date: paymentDate
      }
    })
    createdCashTransactionId = newCashTx.id
  }

  return await tx.debtPayment.create({
    data: {
      debtId: debt.id,
      userId,
      amount,
      paymentDate,
      note: note ?? null,
      bankAccountId: targetBankAccountId,
      isCash: paymentMethod === 'cash',
      transactionId: createdTransactionId,
      cashTransactionId: createdCashTransactionId
    }
  })
}

/**
 * Deletes any bank or cash transactions referenced by the provided payment/debt links.
 */
export async function deleteLinkedPaymentTransactions(
  tx: Prisma.TransactionClient,
  userId: number,
  links: Array<{ transactionId?: number | null; cashTransactionId?: number | null }>
) {
  const transactionIds = Array.from(
    new Set(links.map(l => l.transactionId).filter((id): id is number => typeof id === 'number' && id > 0))
  )
  const cashTransactionIds = Array.from(
    new Set(links.map(l => l.cashTransactionId).filter((id): id is number => typeof id === 'number' && id > 0))
  )

  if (transactionIds.length > 0) {
    await tx.transaction.deleteMany({
      where: { id: { in: transactionIds }, userId }
    })
  }
  if (cashTransactionIds.length > 0) {
    await tx.cashTransaction.deleteMany({
      where: { id: { in: cashTransactionIds }, userId }
    })
  }
}

/**
 * Keeps Debt and DebtPayment records in sync when a linked bank or cash transaction is deleted.
 */
export async function handleLinkedTransactionDeleted(
  tx: Prisma.TransactionClient,
  userId: number,
  field: 'transactionId' | 'cashTransactionId',
  txIds: number[]
) {
  if (txIds.length === 0) return

  const linkedPayments = await tx.debtPayment.findMany({
    where: {
      userId,
      [field]: { in: txIds }
    },
    select: { id: true, debtId: true }
  })

  if (linkedPayments.length > 0) {
    await tx.debtPayment.deleteMany({
      where: {
        id: { in: linkedPayments.map(p => p.id) },
        userId
      }
    })

    const affectedDebtIds = Array.from(new Set(linkedPayments.map(p => p.debtId)))
    for (const debtId of affectedDebtIds) {
      await syncDebtSummaryFromPayments(tx, debtId, userId)
    }
  }

  // Fallback for any legacy debt pointer without a DebtPayment row
  await tx.debt.updateMany({
    where: {
      [field]: { in: txIds },
      userId
    },
    data: {
      status: 'pending',
      paidAmount: 0,
      [field]: null,
      bankAccountId: null,
      isCash: false,
      paymentDate: null
    }
  })
}

/**
 * Keeps Debt and DebtPayment records in sync when a linked bank or cash transaction's amount or date changes.
 */
export async function handleLinkedTransactionUpdated(
  tx: Prisma.TransactionClient,
  userId: number,
  field: 'transactionId' | 'cashTransactionId',
  txId: number,
  updates: { amount?: number; date?: Date }
) {
  if (updates.amount === undefined && !updates.date) return

  const payment = await tx.debtPayment.findFirst({
    where: { [field]: txId, userId },
    include: {
      debt: {
        include: { payments: true }
      }
    }
  })

  if (!payment) {
    if (updates.amount !== undefined) {
      await tx.debt.updateMany({
        where: { [field]: txId, userId },
        data: { amount: updates.amount, paidAmount: updates.amount }
      })
    }
    return
  }

  const oldAmount = payment.amount
  const nextPaymentAmount = updates.amount !== undefined ? updates.amount : oldAmount

  await tx.debtPayment.update({
    where: { id: payment.id },
    data: {
      ...(updates.amount !== undefined && { amount: nextPaymentAmount }),
      ...(updates.date && { paymentDate: updates.date })
    }
  })

  if (updates.amount !== undefined) {
    const otherPaid = payment.debt.payments
      .filter(p => p.id !== payment.id)
      .reduce((sum, p) => sum + p.amount, 0)
    const newTotalPaid = otherPaid + nextPaymentAmount
    const wasSingleFullSettlement =
      payment.debt.payments.length === 1 &&
      Math.abs(payment.debt.amount - oldAmount) <= DEBT_EPSILON

    if (wasSingleFullSettlement || newTotalPaid > payment.debt.amount + DEBT_EPSILON) {
      await tx.debt.update({
        where: { id: payment.debtId },
        data: { amount: wasSingleFullSettlement ? nextPaymentAmount : newTotalPaid }
      })
    }
  }

  await syncDebtSummaryFromPayments(tx, payment.debtId, userId)
}
