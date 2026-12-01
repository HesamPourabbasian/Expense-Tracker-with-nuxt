import { verify } from 'argon2'
import prisma from '~~/server/utils/prisma'
import { createSession } from '~~/server/utils/session'
import { assertRateLimit, clearRateLimit, consumeRateLimit, getClientIp } from '~~/server/utils/rateLimit'

const WINDOW_MS = 15 * 60 * 1000
const MAX_IP_REQUESTS = 20
const MAX_FAILED_ATTEMPTS = 5

export default defineEventHandler(async (event) => {
  const ip = getClientIp(event)
  consumeRateLimit(event, `login:ip:${ip}`, MAX_IP_REQUESTS, WINDOW_MS)

  const body = await readBody<{ username?: unknown; password?: unknown }>(event)
  const username = typeof body?.username === 'string' ? body.username.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!username || !password || username.length > 100 || password.length > 200) {
    throw createError({ statusCode: 400, statusMessage: 'نام کاربری و رمز عبور معتبر الزامی است' })
  }

  const failureKey = `login:fail:${ip}:${username.toLowerCase()}`
  assertRateLimit(event, failureKey, MAX_FAILED_ATTEMPTS, WINDOW_MS)

  const user = await prisma.user.findFirst({
    where: { username: { equals: username, mode: 'insensitive' } }
  })
  if (!user) {
    consumeRateLimit(event, failureKey, MAX_FAILED_ATTEMPTS, WINDOW_MS)
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  const valid = await verify(user.password, password)
  if (!valid) {
    consumeRateLimit(event, failureKey, MAX_FAILED_ATTEMPTS, WINDOW_MS)
    throw createError({ statusCode: 401, statusMessage: 'Invalid credentials' })
  }

  clearRateLimit(failureKey)
  await createSession(event, user.id)

  return { id: user.id, username: user.username, avatar: user.avatar }
})
