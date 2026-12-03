import { randomBytes } from 'node:crypto'
import { requireAuth } from '~~/server/utils/auth'
import { ensureUserCategories } from '~~/server/utils/categories'
import prisma from '~~/server/utils/prisma'
import { parseAccountIcon, parseRequiredText } from '~~/server/utils/validation'

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

export default defineEventHandler(async (event) => {
  const user = await requireAuth(event)
  const body = await readBody<{
    label?: unknown
    flow?: unknown
    icon?: unknown
    color?: unknown
  }>(event)

  const label = parseRequiredText(
    body?.label,
    40,
    'نام دسته‌بندی را وارد کنید',
    'نام دسته‌بندی نباید بیشتر از ۴۰ کاراکتر باشد'
  )
  const flow = body?.flow === 'income' ? 'income' : body?.flow === 'both' ? 'both' : 'expense'
  const icon = body?.icon ? parseAccountIcon(body.icon) : 'lucide:tag'
  const rawColor = typeof body?.color === 'string' ? body.color.trim() : ''
  const color = HEX_COLOR_RE.test(rawColor) ? rawColor : '#2d5c9a'

  await ensureUserCategories(user.id)

  const existingSameLabel = await prisma.transactionCategory.findFirst({
    where: {
      userId: user.id,
      label,
      flow
    }
  })

  if (existingSameLabel) {
    throw createError({
      statusCode: 409,
      statusMessage: 'دسته‌بندی با این نام از قبل وجود دارد'
    })
  }

  const maxSort = await prisma.transactionCategory.aggregate({
    where: { userId: user.id },
    _max: { sortOrder: true }
  })

  const slug = `cat_${randomBytes(5).toString('hex')}`

  const created = await prisma.transactionCategory.create({
    data: {
      userId: user.id,
      slug,
      label,
      flow,
      icon,
      color,
      sortOrder: (maxSort._max.sortOrder ?? 0) + 1
    }
  })

  setResponseStatus(event, 201)
  return {
    dbId: created.id,
    id: created.slug,
    label: created.label,
    flow: created.flow,
    icon: created.icon,
    color: created.color,
    sortOrder: created.sortOrder
  }
})
