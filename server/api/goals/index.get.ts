import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  return await prisma.savingsGoal.findMany({
    where: { userId: user.id },
    orderBy: [{ isCompleted: 'asc' }, { id: 'desc' }]
  })
})
