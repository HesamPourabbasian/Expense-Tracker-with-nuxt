import prisma from '~~/server/utils/prisma'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه بودجه نامعتبر است')

  const existing = await prisma.budget.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'بودجه یافت نشد' })
  }

  await prisma.budget.delete({ where: { id } })
  return { deleted: true }
})
