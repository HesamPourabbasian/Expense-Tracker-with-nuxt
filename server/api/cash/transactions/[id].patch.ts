import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parseInt(getRouterParam(event, 'id')!)
  const body = await readBody(event)

  const transaction = await prisma.cashTransaction.findUnique({ where: { id } })
  if (!transaction || transaction.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Transaction not found' })
  }

  const { type, amount, description, date } = body
  const isBalanceAdjustment = transaction.type === 'balance'

  if (isBalanceAdjustment) {
    if (type && type !== 'balance') {
      throw createError({ statusCode: 400, statusMessage: 'Balance adjustment type cannot be changed' })
    }
  } else if (type && !['income', 'expense'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be income or expense' })
  }

  if (amount !== undefined && (typeof amount !== 'number' || !Number.isFinite(amount) || (!isBalanceAdjustment && amount <= 0))) {
    throw createError({ statusCode: 400, statusMessage: isBalanceAdjustment ? 'Amount must be a valid number' : 'Amount must be a positive number' })
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.cashTransaction.update({
      where: { id },
      data: {
        ...(type && { type }),
        ...(amount !== undefined && { amount }),
        ...(description !== undefined && { description: description || null }),
        ...(date && { date: new Date(date) })
      }
    })

    if (amount !== undefined) {
      await tx.debt.updateMany({
        where: { cashTransactionId: id, userId: user.id },
        data: { amount }
      })
    }

    return updated
  })
})
