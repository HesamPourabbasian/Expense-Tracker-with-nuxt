import prisma from '~~/server/utils/prisma'

const VALID_CATEGORIES = new Set(['personal', 'finance', 'work', 'celebration'])

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{
    title?: unknown
    description?: unknown
    category?: unknown
    eventTime?: unknown
    date?: unknown
  }>(event)

  const title = typeof body?.title === 'string' ? body.title.trim() : ''
  if (!title) {
    throw createError({ statusCode: 400, statusMessage: 'عنوان رویداد الزامی است' })
  }

  const parsedDate = body?.date ? new Date(String(body.date)) : new Date(NaN)
  if (isNaN(parsedDate.getTime())) {
    throw createError({ statusCode: 400, statusMessage: 'تاریخ رویداد نامعتبر است' })
  }

  const rawCategory = typeof body?.category === 'string' ? body.category : 'personal'
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'personal'

  const rawTime = typeof body?.eventTime === 'string' ? body.eventTime.trim() : ''
  if (rawTime && !/^\d{1,2}:\d{2}$/.test(rawTime)) {
    throw createError({ statusCode: 400, statusMessage: 'فرمت ساعت باید به صورت HH:mm باشد' })
  }

  const description = typeof body?.description === 'string' && body.description.trim()
    ? body.description.trim()
    : null

  return await prisma.calendarEvent.create({
    data: {
      userId: user.id,
      title,
      description,
      category,
      eventTime: rawTime || null,
      date: parsedDate
    }
  })
})
