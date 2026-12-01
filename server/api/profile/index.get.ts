import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const currentSessionId = event.context.sessionId as string | undefined
  const now = new Date()

  const profile = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      username: true,
      avatar: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          bankAccounts: true,
          transactions: true,
          cashTransactions: true,
          debts: true,
          cryptoTrades: true,
          calendarEvents: true
        }
      },
      sessions: {
        where: { expiresAt: { gt: now } },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          createdAt: true,
          expiresAt: true
        }
      }
    }
  })

  if (!profile) {
    throw createError({ statusCode: 404, statusMessage: 'کاربر یافت نشد' })
  }

  return {
    id: profile.id,
    username: profile.username,
    avatar: profile.avatar,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
    stats: profile._count,
    sessions: profile.sessions.map((session, index) => ({
      slot: index + 1,
      isCurrent: session.id === currentSessionId,
      createdAt: session.createdAt,
      expiresAt: session.expiresAt
    }))
  }
})
