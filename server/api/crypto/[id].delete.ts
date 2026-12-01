import prisma from '~~/server/utils/prisma'
import { calculateCryptoPortfolio } from '~~/server/utils/crypto'
import { parsePositiveIntId } from '~~/server/utils/validation'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const id = parsePositiveIntId(getRouterParam(event, 'id'), 'Invalid trade ID')

  return await prisma.$transaction(async (tx) => {
    const trade = await tx.cryptoTrade.findFirst({ where: { id, userId: user.id } })
    if (!trade) throw createError({ statusCode: 404, statusMessage: 'Trade not found' })

    const remaining = await tx.cryptoTrade.findMany({ where: { userId: user.id, NOT: { id } } })
    if (!calculateCryptoPortfolio(remaining).valid) {
      throw createError({ statusCode: 400, statusMessage: 'Delete later sell trades before deleting this purchase' })
    }

    await tx.cryptoTrade.delete({ where: { id } })
    return { success: true }
  }, { isolationLevel: 'Serializable' })
})
