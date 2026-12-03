import { requireAuth } from '~~/server/utils/auth'
import { ensureUserCategories } from '~~/server/utils/categories'
import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const param = getRouterParam(event, 'id')?.trim()

  if (!param) {
    throw createError({ statusCode: 400, statusMessage: 'شناسه دسته‌بندی نامعتبر است' })
  }

  if (param === 'other') {
    throw createError({ statusCode: 400, statusMessage: 'دسته‌بندی «سایر موارد» قابل حذف نیست' })
  }

  await ensureUserCategories(user.id)

  const numericId = /^\d+$/.test(param) ? Number(param) : null
  const existing = await prisma.transactionCategory.findFirst({
    where: {
      userId: user.id,
      ...(numericId ? { OR: [{ id: numericId }, { slug: param }] } : { slug: param })
    }
  })

  if (!existing) {
    throw createError({ statusCode: 404, statusMessage: 'دسته‌بندی یافت نشد' })
  }

  if (existing.slug === 'other') {
    throw createError({ statusCode: 400, statusMessage: 'دسته‌بندی «سایر موارد» قابل حذف نیست' })
  }

  await prisma.transactionCategory.delete({
    where: { id: existing.id }
  })

  return { ok: true, id: existing.slug }
})
