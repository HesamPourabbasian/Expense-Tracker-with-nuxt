import prisma from '~~/server/utils/prisma'
import {
  parseNonNegativeAmount,
  parseOptionalText,
  parsePositiveAmount,
  parseRequiredText,
  parseValidDate
} from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{
    title?: unknown
    targetAmount?: unknown
    currentAmount?: unknown
    deadline?: unknown
    note?: unknown
  }>(event)

  const title = parseRequiredText(body?.title, 120, 'عنوان هدف پس‌انداز الزامی است', 'عنوان نباید بیشتر از ۱۲۰ کاراکتر باشد')
  const targetAmount = parsePositiveAmount(body?.targetAmount, 'مبلغ هدف باید عددی مثبت و معتبر باشد')
  const currentAmount = body?.currentAmount !== undefined && body?.currentAmount !== ''
    ? parseNonNegativeAmount(body.currentAmount, 'مبلغ فعلی نامعتبر است')
    : 0
  const deadline = body?.deadline ? parseValidDate(body.deadline, 'تاریخ هدف نامعتبر است') : null
  const note = parseOptionalText(body?.note, 300, 'یادداشت نباید بیشتر از ۳۰۰ کاراکتر باشد')

  return await prisma.savingsGoal.create({
    data: {
      userId: user.id,
      title,
      targetAmount,
      currentAmount,
      deadline,
      note,
      isCompleted: currentAmount >= targetAmount
    }
  })
})
