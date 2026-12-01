import prisma from '~~/server/utils/prisma'
import { isPresetAvatarId } from '#shared/utils/avatar'

const DATA_IMAGE_RE = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/
const MAX_AVATAR_BYTES = 256 * 1024

function hasValidMagicBytes(mimeSubtype: string, buf: Buffer): boolean {
  if (mimeSubtype === 'png') {
    return buf.length >= 8
      && buf[0] === 0x89
      && buf[1] === 0x50
      && buf[2] === 0x4e
      && buf[3] === 0x47
      && buf[4] === 0x0d
      && buf[5] === 0x0a
      && buf[6] === 0x1a
      && buf[7] === 0x0a
  }
  if (mimeSubtype === 'jpeg') {
    return buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff
  }
  if (mimeSubtype === 'webp') {
    return buf.length >= 12
      && buf.subarray(0, 4).toString('ascii') === 'RIFF'
      && buf.subarray(8, 12).toString('ascii') === 'WEBP'
  }
  return false
}

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{ avatar?: unknown }>(event)
  const raw = body?.avatar

  let normalizedAvatar: string | null = null

  if (raw === null || raw === '') {
    normalizedAvatar = null
  } else if (typeof raw === 'string') {
    const trimmed = raw.trim()
    if (isPresetAvatarId(trimmed)) {
      normalizedAvatar = trimmed
    } else {
      const match = DATA_IMAGE_RE.exec(trimmed)
      if (!match) {
        throw createError({
          statusCode: 400,
          statusMessage: 'فرمت آواتار نامعتبر است. فقط تصاویر PNG، JPEG و WebP یا طرح‌های آماده مجاز هستند'
        })
      }

      const [, mimeSubtype, base64Payload] = match
      const buffer = Buffer.from(base64Payload!, 'base64')
      if (!buffer.length || buffer.length > MAX_AVATAR_BYTES) {
        throw createError({
          statusCode: 400,
          statusMessage: 'حجم تصویر آواتار نباید بیشتر از ۲۵۶ کیلوبایت باشد'
        })
      }

      if (!hasValidMagicBytes(mimeSubtype!, buffer)) {
        throw createError({
          statusCode: 400,
          statusMessage: 'محتوای فایل تصویر معتبر نیست'
        })
      }

      normalizedAvatar = trimmed
    }
  } else {
    throw createError({ statusCode: 400, statusMessage: 'مقدار آواتار نامعتبر است' })
  }

  return await prisma.user.update({
    where: { id: user.id },
    data: { avatar: normalizedAvatar },
    select: { id: true, username: true, avatar: true }
  })
})
