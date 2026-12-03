import prisma from '~~/server/utils/prisma'
import { fetchTgjuCurrent, parseTgjuEntry } from '~~/server/utils/tgju'
import { getPhysicalAssetDef } from '#shared/utils/physicalAssets'

export default defineEventHandler(async (event) => {
  const user = event.context.user

  const [assets, tgjuData] = await Promise.all([
    prisma.physicalAsset.findMany({
      where: { userId: user.id },
      orderBy: [{ date: 'desc' }, { id: 'desc' }]
    }),
    fetchTgjuCurrent()
  ])

  const livePriceByKey: Record<string, { price: number; change24h: number; trend: 'up' | 'down' | 'neutral' }> = {}
  if (tgjuData) {
    for (const item of assets) {
      if (livePriceByKey[item.assetKey]) continue
      const def = getPhysicalAssetDef(item.assetKey)
      if (!def) continue
      const parsed = parseTgjuEntry(tgjuData[def.tgjuKey])
      if (parsed) {
        livePriceByKey[item.assetKey] = {
          price: parsed.price,
          change24h: parsed.change24h,
          trend: parsed.trend
        }
      }
    }
  }

  let totalCost = 0
  let totalMarketValue = 0

  const items = assets.map((item) => {
    const def = getPhysicalAssetDef(item.assetKey)
    const live = livePriceByKey[item.assetKey]
    const cost = item.quantity * item.buyPricePerUnit
    const unitMarketPrice = live?.price || 0
    const marketValue = unitMarketPrice > 0 ? item.quantity * unitMarketPrice : cost
    const profit = marketValue - cost

    totalCost += cost
    totalMarketValue += marketValue

    return {
      ...item,
      unitLabel: def?.unitLabel || 'واحد',
      icon: def?.icon || 'lucide:gem',
      unitMarketPrice,
      change24h: live?.change24h || 0,
      trend: live?.trend || 'neutral',
      cost,
      marketValue,
      profit
    }
  })

  return {
    items,
    summary: {
      totalCost,
      totalMarketValue,
      totalProfit: totalMarketValue - totalCost,
      count: items.length
    },
    source: 'TGJU',
    stale: !tgjuData
  }
})
