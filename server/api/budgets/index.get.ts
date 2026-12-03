import moment from 'jalali-moment'
import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const query = getQuery(event)

  const now = moment()
  const year = Number(query.year) || Number(now.format('jYYYY'))
  const month = Number(query.month) || Number(now.format('jMM'))

  const startMoment = moment(`${year}/${month}/1`, 'jYYYY/jM/jD').startOf('day')
  const endMoment = startMoment.clone().endOf('jMonth').endOf('day')
  const startDate = startMoment.toDate()
  const endDate = endMoment.toDate()

  const [budgets, bankExpenses, cashExpenses] = await Promise.all([
    prisma.budget.findMany({
      where: { userId: user.id, year, month },
      orderBy: { id: 'asc' }
    }),
    prisma.transaction.groupBy({
      by: ['category'],
      where: {
        userId: user.id,
        type: 'expense',
        date: { gte: startDate, lte: endDate }
      },
      _sum: { amount: true }
    }),
    prisma.cashTransaction.groupBy({
      by: ['category'],
      where: {
        userId: user.id,
        type: 'expense',
        date: { gte: startDate, lte: endDate }
      },
      _sum: { amount: true }
    })
  ])

  const spentByCategory: Record<string, number> = {}
  for (const row of [...bankExpenses, ...cashExpenses]) {
    const key = row.category || 'other'
    spentByCategory[key] = (spentByCategory[key] || 0) + (row._sum.amount || 0)
  }

  return {
    year,
    month,
    budgets: budgets.map(b => ({
      ...b,
      spent: spentByCategory[b.category] || 0
    })),
    spentByCategory
  }
})
