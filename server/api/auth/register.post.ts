import { hash } from 'argon2'
import prisma from '~~/server/utils/prisma'
import { createSession } from '~~/server/utils/session'
import { consumeRateLimit, getClientIp } from '~~/server/utils/rateLimit'
import { parsePassword, parseUsername } from '~~/server/utils/validation'

const REGISTER_WINDOW_MS = 60 * 60 * 1000
const MAX_REGISTER_PER_IP = 10

export default defineEventHandler(async (event) => {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_REGISTER !== 'true') {
    throw createError({
      statusCode: 403,
      statusMessage: 'ثبت‌نام عمومی غیرفعال است'
    })
  }

  const ip = getClientIp(event)
  consumeRateLimit(event, `register:ip:${ip}`, MAX_REGISTER_PER_IP, REGISTER_WINDOW_MS)

  const body = await readBody<{ username?: unknown; password?: unknown }>(event)
  const username = parseUsername(body?.username)
  const password = parsePassword(body?.password)

  const existing = await prisma.user.findFirst({
    where: { username: { equals: username, mode: 'insensitive' } },
    select: { id: true }
  })

  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'این نام کاربری قبلاً ثبت شده است'
    })
  }

  const hashedPassword = await hash(password)

  let user: { id: number; username: string; avatar: string | null }
  try {
    user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword
      },
      select: {
        id: true,
        username: true,
        avatar: true
      }
    })
  } catch (err: any) {
    if (err?.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'این نام کاربری قبلاً ثبت شده است'
      })
    }
    throw err
  }

  await createSession(event, user.id)
  return user
})
