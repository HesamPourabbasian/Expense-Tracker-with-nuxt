import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const query = getQuery(event)
  const isAll = query.all === 'true' || query.pageSize === 'all'
  const pageSize = isAll ? undefined : (Number(query.pageSize) || 50)
  const requestedPage = Number(query.page ?? 1)
  const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1
  
  const where: any = { userId: user.id }
  
  if (query.bankAccountId) {
    const bankAccountId = Number(query.bankAccountId)
    if (!Number.isInteger(bankAccountId) || bankAccountId <= 0) {
      throw createError({ statusCode: 400, statusMessage: 'Invalid account ID' })
    }
    where.bankAccountId = bankAccountId
  }
  
  if (query.type === 'unnecessary') {
    where.isUnnecessary = true
  } else if (query.type && ['income', 'expense', 'transfer', 'TRANSFER', 'balance'].includes(String(query.type))) {
    where.type = String(query.type).toLowerCase()
  }

  if (query.isUnnecessary !== undefined) {
    where.isUnnecessary = query.isUnnecessary === 'true' || query.isUnnecessary === true
  }

  const [total, transactions] = await prisma.$transaction([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      include: {
        bankAccount: { select: { id: true, name: true, icon: true } },
        sourceAccount: { select: { id: true, name: true, icon: true } },
        destinationAccount: { select: { id: true, name: true, icon: true } }
      },
      orderBy: [{ date: 'desc' }, { id: 'desc' }],
      ...(isAll ? {} : { skip: (page - 1) * (pageSize || 50), take: pageSize })
    })
  ])

  const effectivePageSize = isAll ? (total || 1) : (pageSize || 50)
  return {
    transactions,
    pagination: {
      page: isAll ? 1 : page,
      pageSize: effectivePageSize,
      total,
      totalPages: isAll ? 1 : (total === 0 ? 0 : Math.ceil(total / effectivePageSize))
    }
  }
})
