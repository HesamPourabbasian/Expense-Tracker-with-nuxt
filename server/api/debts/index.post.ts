import prisma from '~~/server/utils/prisma'
import { DEBT_EPSILON } from '#shared/utils/debt'
import {
  DEBT_WITH_PAYMENTS_INCLUDE,
  createDebtPaymentRecord,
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
  const body = await readBody(event)
  const { type, status, paymentMethod, bankAccountId, paymentDate, initialPaidAmount, paymentNote } = body

  const person = parseRequiredText(body?.person, 120, 'نام طرف حساب الزامی است', 'نام طرف حساب نباید بیشتر از ۱۲۰ کاراکتر باشد')
  if (!['I_OWE', 'OWED_TO_ME'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be I_OWE or OWED_TO_ME' })
  }

  const amount = parsePositiveAmount(body?.amount, 'Amount must be a positive finite number')
  const parsedDate = parseValidDate(body?.date, 'تاریخ بدهی یا طلب نامعتبر است')
  const description = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')
  const parsedPaymentNote = parseOptionalText(paymentNote, 500, 'یادداشت پرداخت نباید بیشتر از ۵۰۰ کاراکتر باشد')

  const isPaid = status === 'paid'
  const isPartial = status === 'partial'
  const hasInitialPayment = isPaid || isPartial

  let resolvedPaymentAmount = 0
  if (isPaid) {
    resolvedPaymentAmount = amount
  } else if (isPartial) {
    resolvedPaymentAmount = parsePositiveAmount(initialPaidAmount, 'مبلغ پرداخت‌شده اولیه باید عددی مثبت باشد')
    if (resolvedPaymentAmount > amount + DEBT_EPSILON) {
      throw createError({ statusCode: 400, statusMessage: 'مبلغ پرداخت‌شده نمی‌تواند بیشتر از مبلغ کل تعهد باشد' })
    }
    if (Math.abs(amount - resolvedPaymentAmount) <= DEBT_EPSILON) {
      resolvedPaymentAmount = amount
    }
  }

  const resolvedPaymentDate = paymentDate
    ? parseValidDate(paymentDate, 'تاریخ تسویه نامعتبر است')
    : parsedDate

  if (hasInitialPayment) {
    if (!paymentMethod || !['bank', 'cash', 'none'].includes(paymentMethod)) {
      throw createError({ statusCode: 400, statusMessage: 'لطفاً روش پرداخت معتبر را انتخاب کنید' })
    }
    if (paymentMethod === 'bank') {
      parsePositiveIntId(bankAccountId, 'لطفاً حساب بانکی معتبر را انتخاب کنید')
    }
  }

  return await prisma.$transaction(async (tx) => {
    const debt = await tx.debt.create({
      data: {
        userId: user.id,
        person,
        amount,
        paidAmount: 0,
        type,
        description,
        status: 'pending',
        date: parsedDate,
        paymentDate: null
      },
      include: DEBT_WITH_PAYMENTS_INCLUDE
    })

    if (!hasInitialPayment) {
      return debt
    }

    const partialPayment = resolvedPaymentAmount < amount - DEBT_EPSILON

    await createDebtPaymentRecord(tx, {
      userId: user.id,
      debt,
      amount: resolvedPaymentAmount,
      paymentMethod: paymentMethod as DebtPaymentMethod,
      bankAccountId: paymentMethod === 'bank' ? Number(bankAccountId) : null,
      paymentDate: resolvedPaymentDate,
      note: parsedPaymentNote ?? description,
      isPartial: partialPayment
    })

    return await syncDebtSummaryFromPayments(tx, debt.id, user.id)
  })
})
