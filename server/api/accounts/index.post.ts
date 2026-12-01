import prisma from '~~/server/utils/prisma'
import { parseAccountIcon, parseRequiredText } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody(event)
  const name = parseRequiredText(body?.name, 100, 'نام حساب و نماد الزامی است', 'نام حساب نباید بیشتر از ۱۰۰ کاراکتر باشد')
  const icon = parseAccountIcon(body?.icon)

  return await prisma.bankAccount.create({
    data: { userId: user.id, name, icon }
  })
})
