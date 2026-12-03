import prisma from '~~/server/utils/prisma'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه هدف نامعتبر است')

  const existing = await prisma.savingsGoal.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'هدف پس‌انداز یافت نشد' })
  }

  await prisma.savingsGoal.delete({ where: { id } })
  return { deleted: true }
})
