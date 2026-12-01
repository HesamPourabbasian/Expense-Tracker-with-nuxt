import type { H3Event } from 'h3'
import prisma from './prisma'
import { getVerifiedSessionId } from './session'

export async function getUserFromEvent(event: H3Event) {
  if (event.context.user) return event.context.user

  const sessionId = getVerifiedSessionId(event)
  if (!sessionId) return null

  const session = await prisma.session.findUnique({
    where: { id: sessionId },
    include: {
      user: { select: { id: true, username: true, avatar: true } }
    }
  })

  if (!session) return null

  if (session.expiresAt <= new Date()) {
    await prisma.session.deleteMany({ where: { id: sessionId } })
    return null
  }

  event.context.user = session.user
  event.context.sessionId = session.id

  return session.user
}

export async function requireAuth(event: H3Event) {
  const user = await getUserFromEvent(event)
  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }
  return user
}
