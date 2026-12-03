import prisma from '~~/server/utils/prisma'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه نامعتبر است')

  const existing = await prisma.recurringTransaction.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'مورد دوره‌ای یافت نشد' })
  }

  const body = await readBody<{ isActive?: unknown }>(event)
  return await prisma.recurringTransaction.update({
    where: { id },
    data: {
      ...(body?.isActive !== undefined && { isActive: Boolean(body.isActive) })
    },
    include: {
      bankAccount: { select: { id: true, name: true, icon: true } }
    }
  })
})
