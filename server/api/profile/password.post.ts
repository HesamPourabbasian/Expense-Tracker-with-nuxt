import { hash, verify } from 'argon2'
import prisma from '~~/server/utils/prisma'
import { consumeRateLimit, getClientIp } from '~~/server/utils/rateLimit'
import { parsePassword } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const currentSessionId = event.context.sessionId as string | undefined
  const ip = getClientIp(event)
  consumeRateLimit(event, `pwd:${user.id}:${ip}`, 10, 15 * 60 * 1000)

  const body = await readBody<{ currentPassword?: unknown; newPassword?: unknown }>(event)
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : ''
  if (!currentPassword || currentPassword.length > 200) {
    throw createError({ statusCode: 400, statusMessage: 'رمز عبور فعلی را وارد کنید' })
  }

  const newPassword = parsePassword(body?.newPassword, 'رمز عبور جدید')
  if (newPassword === currentPassword) {
    throw createError({ statusCode: 400, statusMessage: 'رمز عبور جدید نباید با رمز فعلی یکسان باشد' })
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { id: true, password: true }
  })

  if (!dbUser) {
    throw createError({ statusCode: 404, statusMessage: 'کاربر یافت نشد' })
  }

  const valid = await verify(dbUser.password, currentPassword)
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: 'رمز عبور فعلی اشتباه است' })
  }

  const hashedPassword = await hash(newPassword)

  const revokedCount = await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: user.id },
      data: { password: hashedPassword }
    })

    const deleted = await tx.session.deleteMany({
      where: {
        userId: user.id,
        ...(currentSessionId ? { NOT: { id: currentSessionId } } : {})
      }
    })

    return deleted.count
  })

  return { success: true, revokedOtherSessions: revokedCount }
})
