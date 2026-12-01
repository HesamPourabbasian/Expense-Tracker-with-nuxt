import { consumeRateLimit, getClientIp } from '~~/server/utils/rateLimit'

export default defineEventHandler(async (event) => {
  const path = getRequestURL(event).pathname

  if (
    path.startsWith('/api/auth/login') ||
    path.startsWith('/api/auth/register') ||
    path.startsWith('/api/auth/logout') ||
    path.startsWith('/api/auth/me') ||
    path.startsWith('/api/_nuxt_icon')
  ) {
    return
  }

  if (path.startsWith('/api/market/prices') || path.startsWith('/api/crypto/prices')) {
    const ip = getClientIp(event)
    consumeRateLimit(event, `market:${ip}`, 60, 60 * 1000)
    return
  }

  if (path.startsWith('/api/')) {
    const user = await getUserFromEvent(event)
    if (!user) {
      throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
    }
    event.context.user = user
  }
})
