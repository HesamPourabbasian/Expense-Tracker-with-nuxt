import prisma from '~~/server/utils/prisma'
import { parseUsername } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{ username?: unknown }>(event)
  const username = parseUsername(body?.username)

  const duplicate = await prisma.user.findFirst({
    where: {
      username: { equals: username, mode: 'insensitive' },
      NOT: { id: user.id }
    },
    select: { id: true }
  })

  if (duplicate) {
    throw createError({
      statusCode: 409,
      statusMessage: 'این نام کاربری توسط کاربر دیگری ثبت شده است'
    })
  }

  try {
    return await prisma.user.update({
      where: { id: user.id },
      data: { username },
      select: { id: true, username: true, avatar: true }
    })
  } catch (err: any) {
    if (err?.code === 'P2002') {
      throw createError({
        statusCode: 409,
        statusMessage: 'این نام کاربری توسط کاربر دیگری ثبت شده است'
      })
    }
    throw err
  }
})
