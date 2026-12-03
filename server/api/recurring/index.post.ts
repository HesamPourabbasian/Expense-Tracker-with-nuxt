import prisma from '~~/server/utils/prisma'
import { resolveUserCategorySlug } from '~~/server/utils/categories'
import {
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseRequiredText,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{
    title?: unknown
    kind?: unknown
    bankAccountId?: unknown
    type?: unknown
    category?: unknown
    amount?: unknown
    dayOfMonth?: unknown
    nextDueDate?: unknown
    note?: unknown
  }>(event)

  const title = parseRequiredText(body?.title, 120, 'عنوان تراکنش دوره‌ای الزامی است', 'عنوان نباید بیشتر از ۱۲۰ کاراکتر باشد')
  const kind = body?.kind === 'cash' ? 'cash' : 'bank'
  const type = body?.type === 'income' ? 'income' : 'expense'
  const category = await resolveUserCategorySlug(user.id, body?.category)
  const amount = parsePositiveAmount(body?.amount, 'مبلغ باید عددی مثبت و معتبر باشد')
  const nextDueDate = parseValidDate(body?.nextDueDate, 'تاریخ سررسید بعدی نامعتبر است')
  const note = parseOptionalText(body?.note, 300, 'توضیحات نباید بیشتر از ۳۰۰ کاراکتر باشد')

  const rawDay = Number(body?.dayOfMonth ?? 1)
  const dayOfMonth = Number.isInteger(rawDay) && rawDay >= 1 && rawDay <= 31 ? rawDay : 1

  let bankAccountId: number | null = null
  if (kind === 'bank') {
    bankAccountId = parsePositiveIntId(body?.bankAccountId, 'انتخاب حساب بانکی الزامی است')
    const acc = await prisma.bankAccount.findUnique({ where: { id: bankAccountId } })
    if (!acc || acc.userId !== user.id) {
      throw createError({ statusCode: 404, statusMessage: 'حساب بانکی یافت نشد' })
    }
  }

  return await prisma.recurringTransaction.create({
    data: {
      userId: user.id,
      title,
      kind,
      bankAccountId,
      type,
      category,
      amount,
      dayOfMonth,
      nextDueDate,
      note
    },
    include: {
      bankAccount: { select: { id: true, name: true, icon: true } }
    }
  })
})
