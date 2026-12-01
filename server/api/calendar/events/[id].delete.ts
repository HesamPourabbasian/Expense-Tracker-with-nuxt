import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = Number(getRouterParam(event, 'id'))

  if (!Number.isInteger(id) || id <= 0) {
    throw createError({ statusCode: 400, statusMessage: 'شناسه رویداد نامعتبر است' })
  }

  const existing = await prisma.calendarEvent.findUnique({ where: { id } })
  if (!existing || existing.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'رویداد یافت نشد' })
  }

  await prisma.calendarEvent.delete({ where: { id } })
  return { deleted: true }
})
