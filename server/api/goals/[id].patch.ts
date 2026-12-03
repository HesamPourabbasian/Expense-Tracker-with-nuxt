import prisma from '~~/server/utils/prisma'
import {
  parseNonNegativeAmount,
  parseOptionalText,
  parsePositiveAmount,
  parsePositiveIntId,
  parseRequiredText,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه هدف نامعتبر است')
  const body = await readBody<{
    title?: unknown
    targetAmount?: unknown
    currentAmount?: unknown
    addAmount?: unknown
    deadline?: unknown
    note?: unknown
  }>(event)

  const existing = await prisma.savingsGoal.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'هدف پس‌انداز یافت نشد' })
  }

  const title = body?.title !== undefined
    ? parseRequiredText(body.title, 120, 'عنوان هدف نمی‌تواند خالی باشد', 'عنوان نباید بیشتر از ۱۲۰ کاراکتر باشد')
    : existing.title
  const targetAmount = body?.targetAmount !== undefined
    ? parsePositiveAmount(body.targetAmount, 'مبلغ هدف باید عددی مثبت و معتبر باشد')
    : existing.targetAmount

  let currentAmount = existing.currentAmount
  if (body?.addAmount !== undefined) {
    const delta = Number(body.addAmount)
    if (!Number.isFinite(delta) || Math.abs(delta) > 1e15) {
      throw createError({ statusCode: 400, statusMessage: 'مبلغ واریز/برداشت نامعتبر است' })
    }
    currentAmount = Math.max(0, currentAmount + delta)
  } else if (body?.currentAmount !== undefined) {
    currentAmount = parseNonNegativeAmount(body.currentAmount, 'مبلغ فعلی نامعتبر است')
  }

  const deadline = body?.deadline !== undefined
    ? (body.deadline ? parseValidDate(body.deadline, 'تاریخ هدف نامعتبر است') : null)
    : existing.deadline
  const note = body?.note !== undefined
    ? parseOptionalText(body.note, 300, 'یادداشت نباید بیشتر از ۳۰۰ کاراکتر باشد')
    : existing.note

  return await prisma.savingsGoal.update({
    where: { id },
    data: {
      title,
      targetAmount,
      currentAmount,
      deadline,
      note,
      isCompleted: currentAmount >= targetAmount
    }
  })
})
