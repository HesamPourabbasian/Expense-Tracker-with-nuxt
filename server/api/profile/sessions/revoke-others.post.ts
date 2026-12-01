import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const currentSessionId = event.context.sessionId as string | undefined

  const result = await prisma.session.deleteMany({
    where: {
      userId: user.id,
      ...(currentSessionId ? { NOT: { id: currentSessionId } } : {})
    }
  })

  return { success: true, revokedCount: result.count }
})
