import prisma from '~~/server/utils/prisma'
import { resolveUserCategorySlug } from '~~/server/utils/categories'
import { parsePositiveAmount } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{
    category?: unknown
    year?: unknown
    month?: unknown
    limitAmount?: unknown
  }>(event)

  const category = await resolveUserCategorySlug(user.id, body?.category)
  if (!category) {
    throw createError({ statusCode: 400, statusMessage: 'انتخاب دسته‌بندی الزامی است' })
  }

  const year = Number(body?.year)
  const month = Number(body?.month)
  if (!Number.isInteger(year) || year < 1390 || year > 1500 || !Number.isInteger(month) || month < 1 || month > 12) {
    throw createError({ statusCode: 400, statusMessage: 'سال یا ماه شمسی نامعتبر است' })
  }

  const limitAmount = parsePositiveAmount(body?.limitAmount, 'سقف بودجه باید عددی مثبت و معتبر باشد')

  return await prisma.budget.upsert({
    where: {
      userId_category_year_month: {
        userId: user.id,
        category,
        year,
        month
      }
    },
    update: { limitAmount },
    create: {
      userId: user.id,
      category,
      year,
      month,
      limitAmount
    }
  })
})
