import type { H3Event } from 'h3'
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import prisma from './prisma'

const SESSION_MAX_AGE = 60 * 60 * 24 * 7
const SESSION_ID_RE = /^[A-Za-z0-9_-]{24,64}$/

let devFallbackSecret: string | null = null
let warnedWeakSecret = false

function getSessionSecret(event: H3Event): string {
  const configured = useRuntimeConfig(event).sessionSecret
  const secret = typeof configured === 'string' ? configured.trim() : ''

  if (secret && secret !== 'default-secret' && secret.length >= 32) {
    return secret
  }

  if (import.meta.dev) {
    if (!devFallbackSecret) {
      devFallbackSecret = randomBytes(32).toString('hex')
    }
    if (!warnedWeakSecret) {
      warnedWeakSecret = true
      console.warn('[security] NUXT_SESSION_SECRET is missing or shorter than 32 chars; using an ephemeral dev-only secret.')
    }
    return devFallbackSecret
  }

  throw createError({
    statusCode: 500,
    statusMessage: 'Server session secret is not securely configured'
  })
}

function isSecureCookie(event: H3Event): boolean {
  return getRequestProtocol(event, { xForwardedProto: true }) === 'https'
}

function sign(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('base64url')
}

export async function createSession(event: H3Event, userId: number): Promise<void> {
  const sessionId = randomBytes(24).toString('base64url')
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE * 1000)
  const secret = getSessionSecret(event)

  await prisma.$transaction([
    prisma.session.deleteMany({
      where: { expiresAt: { lte: new Date() } }
    }),
    prisma.session.create({
      data: {
        id: sessionId,
        userId,
        expiresAt
      }
    })
  ])

  setCookie(event, 'session_id', `${sessionId}.${sign(sessionId, secret)}`, {
    httpOnly: true,
    secure: isSecureCookie(event),
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE
  })
}

export function getVerifiedSessionId(event: H3Event): string | null {
  const token = getCookie(event, 'session_id')
  if (!token) return null

  const parts = token.split('.')
  if (parts.length !== 2) return null

  const [sessionId, signature] = parts
  if (!sessionId || !signature || !SESSION_ID_RE.test(sessionId)) {
    return null
  }

  const secret = getSessionSecret(event)
  const expected = sign(sessionId, secret)
  const actualBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expected)

  if (actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) {
    return null
  }

  return sessionId
}

export async function revokeSession(event: H3Event): Promise<void> {
  const sessionId = getVerifiedSessionId(event)
  if (sessionId) {
    await prisma.session.deleteMany({ where: { id: sessionId } })
  }

  deleteCookie(event, 'session_id', {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(event)
  })
}
