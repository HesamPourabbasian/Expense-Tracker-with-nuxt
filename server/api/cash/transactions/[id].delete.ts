import prisma from '~~/server/utils/prisma'
import { handleLinkedTransactionDeleted } from '~~/server/utils/debt'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'شناسه تراکنش نامعتبر است' })
  }

  return await prisma.$transaction(async (tx) => {
    const transaction = await tx.cashTransaction.findUnique({ where: { id } })
    if (!transaction || transaction.userId !== user.id) {
      throw createError({ statusCode: 404, statusMessage: 'Transaction not found' })
    }

    await handleLinkedTransactionDeleted(tx, user.id, 'cashTransactionId', [id])

    await tx.cashTransaction.delete({ where: { id } })
    return { success: true }
  })
})
