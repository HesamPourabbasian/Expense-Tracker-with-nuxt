import prisma from '~~/server/utils/prisma'
import { deleteLinkedPaymentTransactions } from '~~/server/utils/debt'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه بدهی نامعتبر است')

  return await prisma.$transaction(async (tx) => {
    const debt = await tx.debt.findUnique({
      where: { id },
      include: {
        payments: {
          select: { transactionId: true, cashTransactionId: true }
        }
      }
    })
    if (!debt || debt.userId !== user.id) {
      throw createError({ statusCode: 404, statusMessage: 'Debt not found' })
    }

    await deleteLinkedPaymentTransactions(tx, user.id, [
      { transactionId: debt.transactionId, cashTransactionId: debt.cashTransactionId },
      ...debt.payments
    ])

    await tx.debt.delete({ where: { id } })
    return { success: true }
  })
})
