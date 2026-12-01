import prisma from '~~/server/utils/prisma'
import { calculateCryptoPortfolio, cryptoAssets, getCryptoAsset } from '~~/server/utils/crypto'
import { parseOptionalText, parsePositiveAmount, parseValidDate } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const body = await readBody<{ symbol?: unknown; type?: unknown; quantity?: unknown; price?: unknown; note?: unknown; date?: unknown }>(event)
  const symbol = typeof body?.symbol === 'string' ? body.symbol.toUpperCase().trim() : ''
  const type = body?.type === 'BUY' || body?.type === 'SELL' ? body.type : ''

  if (!cryptoAssets[symbol]) throw createError({ statusCode: 400, statusMessage: 'Unsupported crypto asset' })
  if (!type) throw createError({ statusCode: 400, statusMessage: 'Trade type must be BUY or SELL' })

  const quantity = parsePositiveAmount(body?.quantity, 'Quantity must be a positive finite number')
  const price = parsePositiveAmount(body?.price, 'Price must be a positive finite number')
  const date = body?.date !== undefined ? parseValidDate(body.date, 'Invalid trade date') : new Date()
  const note = parseOptionalText(body?.note, 500, 'یادداشت نباید بیشتر از ۵۰۰ کاراکتر باشد')
  const totalValue = quantity * price
  if (!Number.isFinite(totalValue)) {
    throw createError({ statusCode: 400, statusMessage: 'Total value exceeds numeric range' })
  }

  return await prisma.$transaction(async (tx) => {
    if (type === 'SELL') {
      const trades = await tx.cryptoTrade.findMany({ where: { userId: user.id, symbol }, orderBy: { date: 'asc' } })
      const available = calculateCryptoPortfolio(trades).grouped.get(symbol)?.quantity || 0
      if (quantity > available + 0.00000001) {
        throw createError({ statusCode: 400, statusMessage: 'Not enough holdings to sell this amount' })
      }
    }

    return await tx.cryptoTrade.create({
      data: {
        userId: user.id,
        asset: getCryptoAsset(symbol).asset,
        symbol,
        type,
        quantity,
        price,
        totalValue,
        note,
        date
      }
    })
  }, { isolationLevel: 'Serializable' })
})
