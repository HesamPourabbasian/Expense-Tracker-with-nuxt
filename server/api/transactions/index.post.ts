import prisma from '~~/server/utils/prisma'
import { getAccountCurrentBalance } from '~~/server/utils/account'
import { resolveUserCategorySlug } from '~~/server/utils/categories'
import { formatBalanceAdjustmentDescription } from '#shared/utils/balance'
import {
  parseNonNegativeAmount,
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)

  const bankAccountId = parsePositiveIntId(body?.bankAccountId, 'شناسه حساب نامعتبر است')
  const type = body?.type
  if (!['income', 'expense', 'balance'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be income, expense, or balance' })
  }

  const parsedDate = parseValidDate(body?.date, 'تاریخ نامعتبر است')
  const description = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')

  if (type === 'balance') {
    const targetBalance = parseNonNegativeAmount(body?.amount, 'Balance must be a valid non-negative number')

    return await prisma.$transaction(async (tx) => {
      const account = await tx.bankAccount.findUnique({ where: { id: bankAccountId } })
      if (!account || account.userId !== user.id) {
        throw createError({ statusCode: 404, statusMessage: 'Account not found' })
      }

      const currentBalance = await getAccountCurrentBalance(bankAccountId, tx)
      const delta = targetBalance - currentBalance

      return await tx.transaction.create({
        data: {
          userId: user.id,
          bankAccountId,
          type: 'balance',
          amount: delta,
          description: formatBalanceAdjustmentDescription(targetBalance, description ?? undefined),
          date: parsedDate,
          isUnnecessary: false
        }
      })
    }, { isolationLevel: 'Serializable' })
  }

  const amount = parsePositiveAmount(body?.amount, 'Amount must be a positive finite number')
  const category = await resolveUserCategorySlug(user.id, body?.category)

  const account = await prisma.bankAccount.findUnique({ where: { id: bankAccountId } })
  if (!account || account.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'Account not found' })
  }

  return await prisma.transaction.create({
    data: {
      userId: user.id,
      bankAccountId,
      type,
      category,
      amount,
      description,
      date: parsedDate,
      isUnnecessary: Boolean(body?.isUnnecessary)
    }
  })
})
