import moment from 'jalali-moment'
import prisma from '~~/server/utils/prisma'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه نامعتبر است')

  return await prisma.$transaction(async (tx) => {
    const item = await tx.recurringTransaction.findUnique({ where: { id } })
    if (!item || item.userId !== user.id) {
      throw createError({ statusCode: 404, statusMessage: 'تراکنش دوره‌ای یافت نشد' })
    }

    const description = item.note ? `${item.title} (${item.note})` : item.title

    if (item.kind === 'bank') {
      if (!item.bankAccountId) {
        throw createError({ statusCode: 400, statusMessage: 'حساب بانکی این مورد مشخص نیست' })
      }
      const acc = await tx.bankAccount.findUnique({ where: { id: item.bankAccountId } })
      if (!acc || acc.userId !== user.id) {
        throw createError({ statusCode: 404, statusMessage: 'حساب بانکی مرتبط یافت نشد' })
      }

      await tx.transaction.create({
        data: {
          userId: user.id,
          bankAccountId: item.bankAccountId,
          type: item.type,
          category: item.category,
          amount: item.amount,
          description,
          date: item.nextDueDate,
          isUnnecessary: false
        }
      })
    } else {
      await tx.cashTransaction.create({
        data: {
          userId: user.id,
          type: item.type,
          category: item.category,
          amount: item.amount,
          description,
          date: item.nextDueDate
        }
      })
    }

    const nextDate = moment(item.nextDueDate).add(1, 'jMonth').toDate()
    return await tx.recurringTransaction.update({
      where: { id },
      data: {
        lastExecutedAt: new Date(),
        nextDueDate: nextDate
      },
      include: {
        bankAccount: { select: { id: true, name: true, icon: true } }
      }
    })
  })
})
