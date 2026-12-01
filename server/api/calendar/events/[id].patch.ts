import prisma from '~~/server/utils/prisma'
import {
  parseOptionalText,
  parsePositiveIntId,
  parseRequiredText,
  parseValidDate
} from '~~/server/utils/validation'

const VALID_CATEGORIES = new Set(['personal', 'finance', 'work', 'celebration'])
const TIME_RE = /^([01]?\d|2[0-3]):[0-5]\d$/

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه رویداد نامعتبر است')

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
    data.title = parseRequiredText(body.title, 140, 'عنوان رویداد نمی‌تواند خالی باشد', 'عنوان رویداد نباید بیشتر از ۱۴۰ کاراکتر باشد')
  }

  if (body?.description !== undefined) {
    data.description = parseOptionalText(body.description, 500, 'توضیحات نباید بیشتر از ۵۰۰ کاراکتر باشد')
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
    if (rawTime && !TIME_RE.test(rawTime)) {
      throw createError({ statusCode: 400, statusMessage: 'فرمت ساعت باید بین 00:00 تا 23:59 باشد' })
    }
    data.eventTime = rawTime || null
  }

  if (body?.date !== undefined) {
    data.date = parseValidDate(body.date, 'تاریخ نامعتبر است')
  }

  if (body?.isDone !== undefined) {
    data.isDone = Boolean(body.isDone)
  }

  return await prisma.calendarEvent.update({
    where: { id },
    data
  })
})
