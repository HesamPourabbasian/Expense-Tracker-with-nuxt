import prisma from '~~/server/utils/prisma'
import { deleteLinkedPaymentTransactions, syncDebtSummaryFromPayments } from '~~/server/utils/debt'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const debtId = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه بدهی نامعتبر است')
  const paymentId = parsePositiveIntId(getRouterParam(event, 'paymentId'), 'شناسه پرداخت نامعتبر است')

  return await prisma.$transaction(async (tx) => {
    const payment = await tx.debtPayment.findUnique({
      where: { id: paymentId },
      select: {
        id: true,
        debtId: true,
        userId: true,
        transactionId: true,
        cashTransactionId: true
      }
    })

    if (!payment || payment.userId !== user.id || payment.debtId !== debtId) {
      throw createError({ statusCode: 404, statusMessage: 'رکورد پرداخت یافت نشد' })
    }

    await deleteLinkedPaymentTransactions(tx, user.id, [payment])

    await tx.debtPayment.delete({
      where: { id: paymentId }
    })

    return await syncDebtSummaryFromPayments(tx, debtId, user.id)
  })
})
