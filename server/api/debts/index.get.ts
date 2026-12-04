import prisma from '~~/server/utils/prisma'
import { DEBT_WITH_PAYMENTS_INCLUDE } from '~~/server/utils/debt'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const query = getQuery(event)

  const where: any = { userId: user.id }

  if (query.type) {
    where.type = query.type
  }

  const debts = await prisma.debt.findMany({
    where,
    include: DEBT_WITH_PAYMENTS_INCLUDE,
    orderBy: { date: 'desc' }
  })

  return debts
})
