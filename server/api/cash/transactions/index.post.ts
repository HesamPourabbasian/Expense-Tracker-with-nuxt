import prisma from '~~/server/utils/prisma'
import { getCashCurrentBalance } from '~~/server/utils/account'
import { formatBalanceAdjustmentDescription } from '#shared/utils/balance'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)
  const { type, amount, description, date } = body

  if (!type || amount === undefined || amount === null || !date) {
    throw createError({ statusCode: 400, statusMessage: 'Missing required fields' })
  }

  if (!['income', 'expense', 'balance'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be income, expense, or balance' })
  }

  const parsedDate = new Date(date)
  if (isNaN(parsedDate.getTime())) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid date' })
  }

  if (type === 'balance') {
    if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
      throw createError({ statusCode: 400, statusMessage: 'Balance must be a non-negative number' })
    }

    return await prisma.$transaction(async (tx) => {
      const currentBalance = await getCashCurrentBalance(user.id, tx)
      const delta = amount - currentBalance

      return await tx.cashTransaction.create({
        data: {
          userId: user.id,
          type: 'balance',
          amount: delta,
          description: formatBalanceAdjustmentDescription(amount, description),
          date: parsedDate
        }
      })
    })
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Amount must be a positive number' })
  }

  const transaction = await prisma.cashTransaction.create({
    data: {
      userId: user.id,
      type,
      amount,
      description: description || null,
      date: parsedDate
    }
  })

  return transaction
})
