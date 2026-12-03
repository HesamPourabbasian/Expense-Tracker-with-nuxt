import { TRANSACTION_CATEGORIES, type TransactionCategoryDef } from '#shared/utils/categories'
import prisma from '~~/server/utils/prisma'

export interface UserCategoryDTO extends TransactionCategoryDef {
  dbId: number
  sortOrder: number
}

export async function ensureUserCategories(userId: number): Promise<void> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { categoriesSeeded: true }
  })

  if (!user || user.categoriesSeeded) return

  await prisma.$transaction(async (tx) => {
    const fresh = await tx.user.findUnique({
      where: { id: userId },
      select: { categoriesSeeded: true }
    })
    if (!fresh || fresh.categoriesSeeded) return

    await tx.transactionCategory.createMany({
      data: TRANSACTION_CATEGORIES.map((cat, index) => ({
        userId,
        slug: cat.id,
        label: cat.label,
        flow: cat.flow,
        icon: cat.icon,
        color: cat.color,
        sortOrder: index
      })),
      skipDuplicates: true
    })

    await tx.user.update({
      where: { id: userId },
      data: { categoriesSeeded: true }
    })
  })
}

export async function getUserCategories(userId: number): Promise<UserCategoryDTO[]> {
  await ensureUserCategories(userId)

  const rows = await prisma.transactionCategory.findMany({
    where: { userId },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }]
  })

  return rows.map((row) => ({
    dbId: row.id,
    id: row.slug,
    label: row.label,
    flow: (row.flow === 'income' || row.flow === 'both' ? row.flow : 'expense') as TransactionCategoryDef['flow'],
    icon: row.icon,
    color: row.color,
    sortOrder: row.sortOrder
  }))
}

export async function resolveUserCategorySlug(userId: number, raw: unknown): Promise<string | null> {
  if (raw === undefined || raw === null || raw === '') return null
  if (typeof raw !== 'string') {
    throw createError({ statusCode: 400, statusMessage: 'دسته‌بندی نامعتبر است' })
  }
  const trimmed = raw.trim()
  if (!trimmed) return null

  await ensureUserCategories(userId)

  const found = await prisma.transactionCategory.findUnique({
    where: { userId_slug: { userId, slug: trimmed } },
    select: { slug: true }
  })

  if (!found) {
    throw createError({ statusCode: 400, statusMessage: 'دسته‌بندی انتخاب‌شده معتبر نیست' })
  }

  return found.slug
}

export async function buildUserCategoryMap(userId: number): Promise<Map<string, TransactionCategoryDef>> {
  const map = new Map<string, TransactionCategoryDef>()
  for (const cat of TRANSACTION_CATEGORIES) {
    map.set(cat.id, cat)
  }
  const userCats = await getUserCategories(userId)
  for (const cat of userCats) {
    map.set(cat.id, cat)
  }
  return map
}
