import prisma from '~~/server/utils/prisma'
import { DEBT_EPSILON, getDebtRemainingAmount } from '#shared/utils/debt'
import {
  createDebtPaymentRecord,
  syncDebtSummaryFromPayments,
  type DebtPaymentMethod
} from '~~/server/utils/debt'
import {
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const debtId = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه بدهی نامعتبر است')
  const body = await readBody(event)

  const amount = parsePositiveAmount(body?.amount, 'مبلغ پرداختی باید عددی مثبت و معتبر باشد')
  const paymentMethod = body?.paymentMethod as DebtPaymentMethod
  if (!['bank', 'cash', 'none'].includes(paymentMethod)) {
    throw createError({ statusCode: 400, statusMessage: 'لطفاً روش پرداخت معتبر را انتخاب کنید' })
  }

  const bankAccountId = paymentMethod === 'bank'
    ? parsePositiveIntId(body?.bankAccountId, 'لطفاً حساب بانکی معتبر را انتخاب کنید')
    : null

  const paymentDate = body?.paymentDate
    ? parseValidDate(body.paymentDate, 'تاریخ پرداخت نامعتبر است')
    : new Date()

  const note = parseOptionalText(body?.note, 500, 'یادداشت نباید بیشتر از ۵۰۰ کاراکتر باشد')
  const txDescription = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')

  return await prisma.$transaction(async (tx) => {
    const debt = await tx.debt.findUnique({
      where: { id: debtId },
      select: {
        id: true,
        userId: true,
        person: true,
        type: true,
        amount: true,
        paidAmount: true,
        status: true,
        description: true
      }
    })

    if (!debt || debt.userId !== user.id) {
      throw createError({ statusCode: 404, statusMessage: 'تعهد مالی یافت نشد' })
    }

    const remaining = getDebtRemainingAmount(debt)
    if (debt.status === 'paid' || remaining <= DEBT_EPSILON) {
      throw createError({ statusCode: 400, statusMessage: 'این تعهد قبلاً به صورت کامل تسویه شده است' })
    }

    if (amount > remaining + DEBT_EPSILON) {
      throw createError({ statusCode: 400, statusMessage: 'مبلغ واردشده نمی‌تواند بیشتر از مبلغ باقی‌مانده باشد' })
    }

    const actualAmount = Math.abs(remaining - amount) <= DEBT_EPSILON ? remaining : amount
    const isPartial = actualAmount < debt.amount - DEBT_EPSILON

    await createDebtPaymentRecord(tx, {
      userId: user.id,
      debt,
      amount: actualAmount,
      paymentMethod,
      bankAccountId,
      paymentDate,
      note,
      txDescription,
      isPartial
    })

    return await syncDebtSummaryFromPayments(tx, debt.id, user.id)
  })
})
