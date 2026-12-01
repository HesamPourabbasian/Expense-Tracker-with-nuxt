import prisma from '~~/server/utils/prisma'
import { parseAccountIcon, parsePositiveIntId, parseRequiredText } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'شناسه حساب نامعتبر است')

  const body = await readBody(event)
  const name = body?.name !== undefined
    ? parseRequiredText(body.name, 100, 'نام حساب نمی‌تواند خالی باشد', 'نام حساب نباید بیشتر از ۱۰۰ کاراکتر باشد')
    : undefined
  const icon = body?.icon !== undefined ? parseAccountIcon(body.icon) : undefined

  const account = await prisma.bankAccount.findUnique({ where: { id } })
  if (!account || account.userId !== user.id) {
    throw createError({ statusCode: 404, statusMessage: 'حساب یافت نشد' })
  }

  return await prisma.bankAccount.update({
    where: { id },
    data: { ...(name && { name }), ...(icon && { icon }) }
  })
})
