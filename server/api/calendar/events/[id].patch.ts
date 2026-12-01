import prisma from '~~/server/utils/prisma'

const VALID_CATEGORIES = new Set(['personal', 'finance', 'work', 'celebration'])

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

  const body = await readBody<{
    title?: unknown
    description?: unknown
    category?: unknown
    eventTime?: unknown
    date?: unknown
    isDone?: unknown
  }>(event)

  const data: Record<string, any> = {}

  if (body?.title !== undefined) {
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    if (!title) {
      throw createError({ statusCode: 400, statusMessage: 'عنوان رویداد نمی‌تواند خالی باشد' })
    }
    data.title = title
  }

  if (body?.description !== undefined) {
    data.description = typeof body.description === 'string' && body.description.trim()
      ? body.description.trim()
      : null
  }

  if (body?.category !== undefined) {
    const cat = typeof body.category === 'string' ? body.category : ''
    if (!VALID_CATEGORIES.has(cat)) {
      throw createError({ statusCode: 400, statusMessage: 'دسته‌بندی رویداد نامعتبر است' })
    }
    data.category = cat
  }

  if (body?.eventTime !== undefined) {
    const rawTime = typeof body.eventTime === 'string' ? body.eventTime.trim() : ''
    if (rawTime && !/^\d{1,2}:\d{2}$/.test(rawTime)) {
      throw createError({ statusCode: 400, statusMessage: 'فرمت ساعت نامعتبر است' })
    }
    data.eventTime = rawTime || null
  }

  if (body?.date !== undefined) {
    const parsedDate = new Date(String(body.date))
    if (isNaN(parsedDate.getTime())) {
      throw createError({ statusCode: 400, statusMessage: 'تاریخ نامعتبر است' })
    }
    data.date = parsedDate
  }

  if (body?.isDone !== undefined) {
    data.isDone = Boolean(body.isDone)
  }

  return await prisma.calendarEvent.update({
    where: { id },
    data
  })
})
