import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  const [
    bankAccounts,
    transactions,
    cashTransactions,
    debts,
    cryptoTrades,
    calendarEvents,
    budgets,
    recurringItems,
    savingsGoals,
    physicalAssets
  ] = await Promise.all([
    prisma.bankAccount.findMany({ where: { userId: user.id }, orderBy: { id: 'asc' } }),
    prisma.transaction.findMany({ where: { userId: user.id }, orderBy: { date: 'desc' } }),
    prisma.cashTransaction.findMany({ where: { userId: user.id }, orderBy: { date: 'desc' } }),
    prisma.debt.findMany({
      where: { userId: user.id },
      include: { payments: { orderBy: { paymentDate: 'desc' } } },
      orderBy: { date: 'desc' }
    }),
    prisma.cryptoTrade.findMany({ where: { userId: user.id }, orderBy: { date: 'desc' } }),
    prisma.calendarEvent.findMany({ where: { userId: user.id }, orderBy: { date: 'desc' } }),
    prisma.budget.findMany({ where: { userId: user.id }, orderBy: [{ year: 'desc' }, { month: 'desc' }] }),
    prisma.recurringTransaction.findMany({ where: { userId: user.id }, orderBy: { nextDueDate: 'asc' } }),
    prisma.savingsGoal.findMany({ where: { userId: user.id }, orderBy: { id: 'asc' } }),
    prisma.physicalAsset.findMany({ where: { userId: user.id }, orderBy: { date: 'desc' } })
  ])

  const stamp = new Date().toISOString().slice(0, 10)
  setResponseHeaders(event, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Disposition': `attachment; filename="kharjyar-backup-${stamp}.json"`
  })

  return {
    exportedAt: new Date().toISOString(),
    version: 1,
    user: { id: user.id, username: user.username },
    data: {
      bankAccounts,
      transactions,
      cashTransactions,
      debts,
      cryptoTrades,
      calendarEvents,
      budgets,
      recurringItems,
      savingsGoals,
      physicalAssets
    }
  }
})
