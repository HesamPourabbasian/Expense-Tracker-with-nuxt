import prisma from '~~/server/utils/prisma'
import { parseOptionalText, parseRequiredText, parseValidDate } from '~~/server/utils/validation'

const VALID_CATEGORIES = new Set(['personal', 'finance', 'work', 'celebration'])
const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{
    title?: unknown
    description?: unknown
    category?: unknown
    eventTime?: unknown
    date?: unknown
  }>(event)

  const title = parseRequiredText(body?.title, 140, 'عنوان رویداد الزامی است', 'عنوان رویداد نباید بیشتر از ۱۴۰ کاراکتر باشد')
  const parsedDate = parseValidDate(body?.date, 'تاریخ رویداد نامعتبر است')

  const rawCategory = typeof body?.category === 'string' ? body.category : 'personal'
  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'personal'

  const rawTime = typeof body?.eventTime === 'string' ? body.eventTime.trim() : ''
  if (rawTime && !TIME_RE.test(rawTime)) {
    throw createError({ statusCode: 400, statusMessage: 'فرمت ساعت باید به صورت HH:mm (00:00 تا 23:59) باشد' })
  }

  const description = parseOptionalText(body?.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')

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
