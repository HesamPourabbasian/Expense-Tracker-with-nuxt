import { hash } from 'argon2'
import prisma from '~~/server/utils/prisma'
import { createSession } from '~~/server/utils/session'
import { consumeRateLimit, getClientIp } from '~~/server/utils/rateLimit'

const USERNAME_RE = /^[a-zA-Z0-9_.-]{3,32}$/
const REGISTER_WINDOW_MS = 60 * 60 * 1000
const MAX_REGISTER_PER_IP = 10

export default defineEventHandler(async (event) => {
  const ip = getClientIp(event)
  consumeRateLimit(event, `register:ip:${ip}`, MAX_REGISTER_PER_IP, REGISTER_WINDOW_MS)

  const body = await readBody<{ username?: unknown; password?: unknown }>(event)
  const username = typeof body?.username === 'string' ? body.username.trim() : ''
  const password = typeof body?.password === 'string' ? body.password : ''

  if (!USERNAME_RE.test(username)) {
    throw createError({
      statusCode: 400,
      statusMessage: 'نام کاربری باید ۳ تا ۳۲ کاراکتر و شامل حروف انگلیسی، اعداد یا _ . - باشد'
    })
  }

  if (password.length < 8 || password.length > 200) {
    throw createError({
      statusCode: 400,
      statusMessage: 'رمز عبور باید بین ۸ تا ۲۰۰ کاراکتر باشد'
    })
  }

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

  let user: { id: number; username: string }
  try {
    user = await prisma.user.create({
      data: {
        username,
        password: hashedPassword
      },
      select: {
        id: true,
        username: true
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
