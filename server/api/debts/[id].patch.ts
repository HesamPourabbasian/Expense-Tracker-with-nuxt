import prisma from '~~/server/utils/prisma'
import { DEBT_EPSILON, buildDebtTransactionDescription } from '#shared/utils/debt'
import {
  createDebtPaymentRecord,
  deleteLinkedPaymentTransactions,
  syncDebtSummaryFromPayments,
  type DebtPaymentMethod
} from '~~/server/utils/debt'
import {
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseRequiredText,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه بدهی نامعتبر است')
  const body = await readBody(event)

  const { person, amount, type, description, status, date, paymentMethod, bankAccountId, paymentDate } = body

  if (type !== undefined && !['I_OWE', 'OWED_TO_ME'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be I_OWE or OWED_TO_ME' })
  }

  const parsedAmount = amount !== undefined ? parsePositiveAmount(amount, 'Amount must be a positive finite number') : undefined
  const parsedPerson = person !== undefined
    ? parseRequiredText(person, 120, 'نام طرف حساب نمی‌تواند خالی باشد', 'نام طرف حساب نباید بیشتر از ۱۲۰ کاراکتر باشد')
    : undefined
  const parsedDescription = description !== undefined
    ? parseOptionalText(description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')
    : undefined
  const parsedDate = date !== undefined ? parseValidDate(date, 'تاریخ نامعتبر است') : undefined
  const parsedPaymentDate = paymentDate !== undefined
    ? (paymentDate ? parseValidDate(paymentDate, 'تاریخ تسویه نامعتبر است') : null)
    : undefined

  if (status !== undefined && !['pending', 'paid'].includes(status)) {
    throw createError({ statusCode: 400, statusMessage: 'Status must be pending or paid' })
  }

  return await prisma.$transaction(async (tx) => {
    const existing = await tx.debt.findUnique({
      where: { id },
      include: {
        payments: {
          orderBy: [{ paymentDate: 'desc' }, { id: 'desc' }]
        }
      }
    })

    if (!existing || existing.userId !== user.id) {
      throw createError({ statusCode: 404, statusMessage: 'Debt not found' })
    }

    const nextStatus = status !== undefined ? status : existing.status
    const nextType = (type !== undefined ? type : existing.type) as 'I_OWE' | 'OWED_TO_ME'
    const nextAmount = parsedAmount !== undefined ? parsedAmount : existing.amount
    const nextPerson = parsedPerson !== undefined ? parsedPerson : existing.person
    const nextDescription = parsedDescription !== undefined ? parsedDescription : existing.description
    const nextDate = parsedDate !== undefined ? parsedDate : existing.date
    const nextPaymentDate = parsedPaymentDate !== undefined
      ? (parsedPaymentDate || nextDate)
      : (existing.paymentDate || nextDate)

    const txType = nextType === 'I_OWE' ? 'expense' : 'income'

    // Case 1: Reverting from paid to pending (clears all recorded payments and their transactions)
    if (existing.status === 'paid' && nextStatus === 'pending') {
      await deleteLinkedPaymentTransactions(tx, user.id, [
        { transactionId: existing.transactionId, cashTransactionId: existing.cashTransactionId },
        ...existing.payments
      ])
      await tx.debtPayment.deleteMany({
        where: { debtId: id, userId: user.id }
      })

      await tx.debt.update({
        where: { id },
        data: {
          person: nextPerson,
          amount: nextAmount,
          paidAmount: 0,
          type: nextType,
          description: nextDescription,
          status: 'pending',
          date: nextDate,
          paymentDate: null,
          bankAccountId: null,
          isCash: false,
          transactionId: null,
          cashTransactionId: null
        }
      })

      return await syncDebtSummaryFromPayments(tx, id, user.id)
    }

    // For all other cases, total amount cannot drop below already-paid amount (except single-payment paid edit)
    const isSinglePaidEdit = existing.status === 'paid' && nextStatus === 'paid' && existing.payments.length <= 1
    if (!isSinglePaidEdit && nextAmount < existing.paidAmount - DEBT_EPSILON) {
      throw createError({
        statusCode: 400,
        statusMessage: 'مبلغ کل تعهد نمی‌تواند کمتر از مبلغی باشد که تاکنون پرداخت/دریافت شده است'
      })
    }

    // Keep transaction type in sync if debt type changed (I_OWE <-> OWED_TO_ME)
    if (nextType !== existing.type && existing.payments.length > 0) {
      const txIds = existing.payments.map(p => p.transactionId).filter((tid): tid is number => typeof tid === 'number')
      const cashTxIds = existing.payments.map(p => p.cashTransactionId).filter((cid): cid is number => typeof cid === 'number')
      if (txIds.length > 0) {
        await tx.transaction.updateMany({
          where: { id: { in: txIds }, userId: user.id },
          data: { type: txType }
        })
      }
      if (cashTxIds.length > 0) {
        await tx.cashTransaction.updateMany({
          where: { id: { in: cashTxIds }, userId: user.id },
          data: { type: txType }
        })
      }
    }

    await tx.debt.update({
      where: { id },
      data: {
        person: nextPerson,
        amount: nextAmount,
        type: nextType,
        description: nextDescription,
        date: nextDate
      }
    })

    // Case 2: Staying pending (with optional existing partial payments)
    if (existing.status === 'pending' && nextStatus === 'pending') {
      return await syncDebtSummaryFromPayments(tx, id, user.id)
    }

    // Case 3: Paying remaining balance from pending -> paid
    if (existing.status === 'pending' && nextStatus === 'paid') {
      const remaining = Math.max(0, nextAmount - existing.paidAmount)
      if (remaining > DEBT_EPSILON) {
        const method = (paymentMethod || (bankAccountId ? 'bank' : 'cash')) as DebtPaymentMethod
        if (!['bank', 'cash', 'none'].includes(method)) {
          throw createError({ statusCode: 400, statusMessage: 'روش پرداخت نامعتبر است' })
        }

        await createDebtPaymentRecord(tx, {
          userId: user.id,
          debt: {
            id,
            person: nextPerson,
            type: nextType,
            amount: nextAmount,
            description: nextDescription
          },
          amount: remaining,
          paymentMethod: method,
          bankAccountId: method === 'bank' ? Number(bankAccountId || existing.bankAccountId) : null,
          paymentDate: nextPaymentDate,
          note: nextDescription,
          isPartial: existing.paidAmount > DEBT_EPSILON
        })
      }

      return await syncDebtSummaryFromPayments(tx, id, user.id)
    }

    // Case 4: Already paid and staying paid
    if (existing.payments.length > 1) {
      // Multi-installment debt: amount/metadata updated above; sync recalculates status if amount increased
      return await syncDebtSummaryFromPayments(tx, id, user.id)
    }

    // Single-payment (or legacy 0-payment) paid debt: keep payment & transaction synced
    const singlePayment = existing.payments[0]
    const inferredExistingMethod: DebtPaymentMethod = singlePayment
      ? (singlePayment.isCash ? 'cash' : (singlePayment.bankAccountId ? 'bank' : 'none'))
      : (existing.isCash ? 'cash' : (existing.bankAccountId ? 'bank' : 'none'))
    const targetMethod = (paymentMethod || (bankAccountId !== undefined ? (bankAccountId ? 'bank' : 'cash') : inferredExistingMethod)) as DebtPaymentMethod

    if (!['bank', 'cash', 'none'].includes(targetMethod)) {
      throw createError({ statusCode: 400, statusMessage: 'روش پرداخت نامعتبر است' })
    }

    const txDescription = buildDebtTransactionDescription(nextType, nextPerson, false, nextDescription)
    const existingTxId = singlePayment?.transactionId ?? existing.transactionId
    const existingCashTxId = singlePayment?.cashTransactionId ?? existing.cashTransactionId

    let finalBankAccountId: number | null = null
    let finalIsCash = false
    let finalTransactionId: number | null = null
    let finalCashTransactionId: number | null = null

    if (targetMethod === 'bank') {
      const targetBankAccountId = Number(
        bankAccountId !== undefined ? bankAccountId : (singlePayment?.bankAccountId ?? existing.bankAccountId)
      )
      if (!Number.isInteger(targetBankAccountId) || targetBankAccountId <= 0) {
        throw createError({ statusCode: 400, statusMessage: 'لطفاً حساب بانکی معتبر انتخاب کنید' })
      }
      const account = await tx.bankAccount.findUnique({ where: { id: targetBankAccountId } })
      if (!account || account.userId !== user.id) {
        throw createError({ statusCode: 404, statusMessage: 'حساب بانکی یافت نشد' })
      }

      if (existingCashTxId) {
        await tx.cashTransaction.deleteMany({ where: { id: existingCashTxId, userId: user.id } })
      }

      if (existingTxId) {
        await tx.transaction.update({
          where: { id: existingTxId },
          data: {
            bankAccountId: targetBankAccountId,
            type: txType,
            amount: nextAmount,
            description: txDescription,
            date: nextPaymentDate
          }
        })
        finalTransactionId = existingTxId
      } else {
        const newTx = await tx.transaction.create({
          data: {
            userId: user.id,
            bankAccountId: targetBankAccountId,
            type: txType,
            amount: nextAmount,
            description: txDescription,
            date: nextPaymentDate
          }
        })
        finalTransactionId = newTx.id
      }
      finalBankAccountId = targetBankAccountId
    } else if (targetMethod === 'cash') {
      if (existingTxId) {
        await tx.transaction.deleteMany({ where: { id: existingTxId, userId: user.id } })
      }

      if (existingCashTxId) {
        await tx.cashTransaction.update({
          where: { id: existingCashTxId },
          data: {
            type: txType,
            amount: nextAmount,
            description: txDescription,
            date: nextPaymentDate
          }
        })
        finalCashTransactionId = existingCashTxId
      } else {
        const newCashTx = await tx.cashTransaction.create({
          data: {
            userId: user.id,
            type: txType,
            amount: nextAmount,
            description: txDescription,
            date: nextPaymentDate
          }
        })
        finalCashTransactionId = newCashTx.id
      }
      finalIsCash = true
    } else {
      await deleteLinkedPaymentTransactions(tx, user.id, [
        { transactionId: existingTxId, cashTransactionId: existingCashTxId }
      ])
    }

    if (singlePayment) {
      await tx.debtPayment.update({
        where: { id: singlePayment.id },
        data: {
          amount: nextAmount,
          paymentDate: nextPaymentDate,
          note: nextDescription,
          bankAccountId: finalBankAccountId,
          isCash: finalIsCash,
          transactionId: finalTransactionId,
          cashTransactionId: finalCashTransactionId
        }
      })
    } else {
      await tx.debtPayment.create({
        data: {
          debtId: id,
          userId: user.id,
          amount: nextAmount,
          paymentDate: nextPaymentDate,
          note: nextDescription,
          bankAccountId: finalBankAccountId,
          isCash: finalIsCash,
          transactionId: finalTransactionId,
          cashTransactionId: finalCashTransactionId
        }
      })
    }

    return await syncDebtSummaryFromPayments(tx, id, user.id)
  })
})
