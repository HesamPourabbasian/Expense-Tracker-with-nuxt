import prisma from '~~/server/utils/prisma'
import { getPhysicalAssetDef } from '#shared/utils/physicalAssets'
import { parseOptionalText, parsePositiveAmount, parseValidDate } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{
    assetKey?: unknown
    quantity?: unknown
    buyPricePerUnit?: unknown
    note?: unknown
    date?: unknown
  }>(event)

  const assetKey = typeof body?.assetKey === 'string' ? body.assetKey.trim() : ''
  const def = getPhysicalAssetDef(assetKey)
  if (!def) {
    throw createError({ statusCode: 400, statusMessage: 'دارایی انتخاب‌شده معتبر نیست' })
  }

  const quantity = parsePositiveAmount(body?.quantity, 'مقدار دارایی باید عددی مثبت و معتبر باشد')
  const buyPricePerUnit = parsePositiveAmount(body?.buyPricePerUnit, 'قیمت خرید هر واحد باید عددی مثبت و معتبر باشد')
  const date = body?.date ? parseValidDate(body.date, 'تاریخ خرید نامعتبر است') : new Date()
  const note = parseOptionalText(body?.note, 300, 'یادداشت نباید بیشتر از ۳۰۰ کاراکتر باشد')

  return await prisma.physicalAsset.create({
    data: {
      userId: user.id,
      assetKey: def.assetKey,
      name: def.name,
      symbol: def.symbol,
      assetGroup: def.assetGroup,
      quantity,
      buyPricePerUnit,
      note,
      date
    }
  })
})
