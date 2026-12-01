import prisma from '~~/server/utils/prisma'
import { getAccountCurrentBalance } from '~~/server/utils/account'
import { formatBalanceAdjustmentDescription } from '#shared/utils/balance'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)
  const { bankAccountId, type, amount, description, date, isUnnecessary } = body

  if (!bankAccountId || !type || amount === undefined || amount === null || !date) {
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
      const account = await tx.bankAccount.findUnique({ where: { id: bankAccountId } })
      if (!account || account.userId !== user.id) {
        throw createError({ statusCode: 404, statusMessage: 'Account not found' })
      }

      const currentBalance = await getAccountCurrentBalance(bankAccountId, tx)
      const delta = amount - currentBalance

      return await tx.transaction.create({
        data: {
          userId: user.id,
          bankAccountId,
          type: 'balance',
          amount: delta,
          description: formatBalanceAdjustmentDescription(amount, description),
          date: parsedDate,
          isUnnecessary: false
        }
      })
    })
  }

  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'Amount must be a positive number' })
  }

  const account = await prisma.bankAccount.findUnique({ where: { id: bankAccountId } })
  if (!account || account.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  }

  const transaction = await prisma.transaction.create({
    data: {
      userId: user.id,
      bankAccountId,
      type,
      amount,
      description: description || null,
      date: parsedDate,
      isUnnecessary: Boolean(isUnnecessary)
    }
  })

  return transaction
})
