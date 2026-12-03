import prisma from '~~/server/utils/prisma'
import { getCashCurrentBalance } from '~~/server/utils/account'
import { resolveUserCategorySlug } from '~~/server/utils/categories'
import { formatBalanceAdjustmentDescription } from '#shared/utils/balance'
import {
  parseNonNegativeAmount,
  parseOptionalText,
  parsePositiveAmount,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)
  const type = body?.type

  if (!['income', 'expense', 'balance'].includes(type)) {
    throw createError({ statusCode: 400, statusMessage: 'Type must be income, expense, or balance' })
  }

  const parsedDate = parseValidDate(body?.date, 'تاریخ نامعتبر است')
  const description = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')

  if (type === 'balance') {
    const targetBalance = parseNonNegativeAmount(body?.amount, 'Balance must be a valid non-negative number')

    return await prisma.$transaction(async (tx) => {
      const currentBalance = await getCashCurrentBalance(user.id, tx)
      const delta = targetBalance - currentBalance

      return await tx.cashTransaction.create({
        data: {
          userId: user.id,
          type: 'balance',
          amount: delta,
          description: formatBalanceAdjustmentDescription(targetBalance, description ?? undefined),
          date: parsedDate
        }
      })
    }, { isolationLevel: 'Serializable' })
  }

  const amount = parsePositiveAmount(body?.amount, 'Amount must be a positive finite number')
  const category = await resolveUserCategorySlug(user.id, body?.category)

  return await prisma.cashTransaction.create({
    data: {
      userId: user.id,
      type,
      category,
      amount,
      description,
      date: parsedDate
    }
  })
})
