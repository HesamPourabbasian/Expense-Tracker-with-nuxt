const MAX_MONETARY_AMOUNT = 1e15
const ICON_NAME_RE = /^[a-z0-9-]+:[a-z0-9-]+$/

export function parsePositiveIntId(raw: unknown, errorMessage = 'شناسه نامعتبر است'): number {
  const value = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isInteger(value) || value <= 0) {
    throw createError({ statusCode: 400, statusMessage: errorMessage })
  }
  return value
}

export function parsePositiveAmount(raw: unknown, errorMessage = 'مبلغ باید عددی مثبت باشد'): number {
  const value = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(value) || value <= 0 || value > MAX_MONETARY_AMOUNT) {
    throw createError({ statusCode: 400, statusMessage: errorMessage })
  }
  return value
}

export function parseNonNegativeAmount(raw: unknown, errorMessage = 'مبلغ نامعتبر است'): number {
  const value = typeof raw === 'number' ? raw : Number(raw)
  if (!Number.isFinite(value) || value < 0 || value > MAX_MONETARY_AMOUNT) {
    throw createError({ statusCode: 400, statusMessage: errorMessage })
  }
  return value
}

export function parseValidDate(raw: unknown, errorMessage = 'تاریخ نامعتبر است'): Date {
  if (raw === undefined || raw === null || raw === '') {
    throw createError({ statusCode: 400, statusMessage: errorMessage })
  }
  const date = new Date(String(raw))
  if (Number.isNaN(date.getTime())) {
    throw createError({ statusCode: 400, statusMessage: errorMessage })
  }
  return date
}

export function parseRequiredText(
  raw: unknown,
  maxLength: number,
  emptyMessage: string,
  tooLongMessage: string
): string {
  const text = typeof raw === 'string' ? raw.trim() : ''
  if (!text) {
    throw createError({ statusCode: 400, statusMessage: emptyMessage })
  }
  if (text.length > maxLength) {
    throw createError({ statusCode: 400, statusMessage: tooLongMessage })
  }
  return text
}

export function parseOptionalText(raw: unknown, maxLength: number, tooLongMessage: string): string | null {
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  if (trimmed.length > maxLength) {
    throw createError({ statusCode: 400, statusMessage: tooLongMessage })
  }
  return trimmed
}

export function parseAccountIcon(raw: unknown): string {
  const icon = typeof raw === 'string' ? raw.trim() : ''
  if (!icon || icon.length > 80 || !ICON_NAME_RE.test(icon)) {
    throw createError({ statusCode: 400, statusMessage: 'نماد انتخاب‌شده نامعتبر است' })
  }
  return icon
}
