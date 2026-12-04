import prisma from '~~/server/utils/prisma'
import { resolveUserCategorySlug } from '~~/server/utils/categories'
import { handleLinkedTransactionUpdated } from '~~/server/utils/debt'
import {
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه تراکنش نامعتبر است')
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

  let parsedAmount: number | undefined
  if (amount !== undefined) {
    if (isBalanceAdjustment) {
      const num = typeof amount === 'number' ? amount : Number(amount)
      if (!Number.isFinite(num) || Math.abs(num) > 1e15) {
        throw createError({ statusCode: 400, statusMessage: 'Amount must be a valid finite number' })
      }
      parsedAmount = num
    } else {
      parsedAmount = parsePositiveAmount(amount, 'Amount must be a positive finite number')
    }
  }

  const parsedDate = date !== undefined ? parseValidDate(date, 'تاریخ نامعتبر است') : undefined
  const parsedDescription = description !== undefined
    ? parseOptionalText(description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')
    : undefined
  const parsedCategory = !isBalanceAdjustment && body?.category !== undefined
    ? await resolveUserCategorySlug(user.id, body.category)
    : undefined

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.cashTransaction.update({
      where: { id },
      data: {
        ...(type && { type }),
        ...(parsedCategory !== undefined && { category: parsedCategory }),
        ...(parsedAmount !== undefined && { amount: parsedAmount }),
        ...(parsedDescription !== undefined && { description: parsedDescription }),
        ...(parsedDate && { date: parsedDate })
      }
    })

    if (parsedAmount !== undefined || parsedDate) {
      await handleLinkedTransactionUpdated(tx, user.id, 'cashTransactionId', id, {
        amount: parsedAmount,
        date: parsedDate
      })
    }

    return updated
  })
})
