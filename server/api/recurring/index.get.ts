import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  return await prisma.recurringTransaction.findMany({
    where: { userId: user.id },
    include: {
      bankAccount: { select: { id: true, name: true, icon: true } }
    },
    orderBy: [{ isActive: 'desc' }, { nextDueDate: 'asc' }]
  })
})
