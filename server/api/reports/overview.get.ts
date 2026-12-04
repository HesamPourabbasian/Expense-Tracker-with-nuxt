import moment from 'jalali-moment'
import prisma from '~~/server/utils/prisma'
import { calculateAccountBalance } from '~~/server/utils/account'
import { calculateCashBalance } from '#shared/utils/balance'
import { calculateCryptoPortfolio } from '~~/server/utils/crypto'
import { fetchTgjuCurrent, parseTgjuEntry, resolveTgjuCryptos } from '~~/server/utils/tgju'
import { buildUserCategoryMap } from '~~/server/utils/categories'
import { getPhysicalAssetDef } from '#shared/utils/physicalAssets'
import { getDebtRemainingAmount } from '#shared/utils/debt'

const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
]

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const query = getQuery(event)

  const q = typeof query.q === 'string' ? query.q.trim() : ''
  const type = typeof query.type === 'string' ? query.type : ''
  const category = typeof query.category === 'string' ? query.category : ''
  const source = typeof query.source === 'string' ? query.source : 'all'
  const fromDate = typeof query.fromDate === 'string' && query.fromDate ? new Date(query.fromDate) : null
  const toDate = typeof query.toDate === 'string' && query.toDate ? new Date(query.toDate) : null
  const minAmount = query.minAmount !== undefined && query.minAmount !== '' ? Number(query.minAmount) : null
  const maxAmount = query.maxAmount !== undefined && query.maxAmount !== '' ? Number(query.maxAmount) : null

  const dateFilter: Record<string, Date> = {}
  if (fromDate && !Number.isNaN(fromDate.getTime())) dateFilter.gte = fromDate
  if (toDate && !Number.isNaN(toDate.getTime())) dateFilter.lte = toDate

  const amountFilter: Record<string, number> = {}
  if (minAmount !== null && Number.isFinite(minAmount)) amountFilter.gte = minAmount
  if (maxAmount !== null && Number.isFinite(maxAmount)) amountFilter.lte = maxAmount

  const now = moment()
  const sixMonthsStart = now.clone().subtract(5, 'jMonth').startOf('jMonth').toDate()
  const currentMonthStart = now.clone().startOf('jMonth').toDate()
  const currentMonthEnd = now.clone().endOf('jMonth').toDate()

  const [
    bankAccounts,
    allBankTxForNetWorth,
    allCashTxForNetWorth,
    debts,
    cryptoTrades,
    physicalAssets,
    tgjuData,
    recentBankTx,
    recentCashTx,
    searchBankRows,
    searchCashRows
  ] = await Promise.all([
    prisma.bankAccount.findMany({ where: { userId: user.id }, select: { id: true, name: true } }),
    prisma.transaction.findMany({
      where: { userId: user.id },
      select: { type: true, amount: true, bankAccountId: true, sourceAccountId: true, destinationAccountId: true }
    }),
    prisma.cashTransaction.findMany({
      where: { userId: user.id },
      select: { type: true, amount: true }
    }),
    prisma.debt.findMany({
      where: { userId: user.id, status: 'pending' },
      select: { type: true, amount: true, paidAmount: true, status: true }
    }),
    prisma.cryptoTrade.findMany({
      where: { userId: user.id },
      orderBy: { date: 'asc' }
    }),
    prisma.physicalAsset.findMany({
      where: { userId: user.id }
    }),
    fetchTgjuCurrent(),
    prisma.transaction.findMany({
      where: { userId: user.id, date: { gte: sixMonthsStart }, type: { in: ['income', 'expense'] } },
      select: { type: true, category: true, amount: true, date: true, isUnnecessary: true }
    }),
    prisma.cashTransaction.findMany({
      where: { userId: user.id, date: { gte: sixMonthsStart }, type: { in: ['income', 'expense'] } },
      select: { type: true, category: true, amount: true, date: true }
    }),
    source === 'cash'
      ? []
      : prisma.transaction.findMany({
          where: {
            userId: user.id,
            ...(type && { type }),
            ...(category && { category }),
            ...(Object.keys(dateFilter).length && { date: dateFilter }),
            ...(Object.keys(amountFilter).length && { amount: amountFilter }),
            ...(q && { description: { contains: q, mode: 'insensitive' } })
          },
          include: { bankAccount: { select: { id: true, name: true, icon: true } } },
          orderBy: { date: 'desc' },
          take: 150
        }),
    source === 'bank'
      ? []
      : prisma.cashTransaction.findMany({
          where: {
            userId: user.id,
            ...(type && { type }),
            ...(category && { category }),
            ...(Object.keys(dateFilter).length && { date: dateFilter }),
            ...(Object.keys(amountFilter).length && { amount: amountFilter }),
            ...(q && { description: { contains: q, mode: 'insensitive' } })
          },
          orderBy: { date: 'desc' },
          take: 150
        })
  ])

  // 1. Net Worth Calculation
  const bankTotal = bankAccounts.reduce((sum, acc) => sum + calculateAccountBalance(allBankTxForNetWorth, acc.id), 0)
  const cashTotal = calculateCashBalance(allCashTxForNetWorth)
  const owedToMe = debts.filter(d => d.type === 'OWED_TO_ME').reduce((s, d) => s + getDebtRemainingAmount(d), 0)
  const iOwe = debts.filter(d => d.type === 'I_OWE').reduce((s, d) => s + getDebtRemainingAmount(d), 0)

  let cryptoTotal = 0
  const { grouped } = calculateCryptoPortfolio(cryptoTrades)
  if (tgjuData) {
    const cryptoPriceMap = new Map(resolveTgjuCryptos(tgjuData).map(c => [c.symbol, c.price]))
    for (const [symbol, holding] of grouped.entries()) {
      if (holding.quantity > 0.00000001) {
        cryptoTotal += holding.quantity * (cryptoPriceMap.get(symbol) || 0)
      }
    }
  } else {
    for (const [, holding] of grouped.entries()) {
      if (holding.quantity > 0.00000001) cryptoTotal += holding.invested
    }
  }

  let physicalTotal = 0
  for (const item of physicalAssets) {
    const def = getPhysicalAssetDef(item.assetKey)
    const parsed = def && tgjuData ? parseTgjuEntry(tgjuData[def.tgjuKey]) : null
    const unitPrice = parsed?.price || item.buyPricePerUnit
    physicalTotal += item.quantity * unitPrice
  }

  const netWorth = bankTotal + cashTotal + cryptoTotal + physicalTotal + owedToMe - iOwe

  // 2. 6-month Jalali Income vs Expense Series
  const monthlySeries: Array<{ key: string; label: string; income: number; expense: number }> = []
  for (let i = 5; i >= 0; i--) {
    const m = now.clone().subtract(i, 'jMonth')
    const jY = Number(m.format('jYYYY'))
    const jM = Number(m.format('jMM'))
    monthlySeries.push({
      key: `${jY}-${jM}`,
      label: `${JALALI_MONTHS[jM - 1]} ${jY}`,
      income: 0,
      expense: 0
    })
  }
  const monthMap = new Map(monthlySeries.map(m => [m.key, m]))

  // 3. Current month Category Breakdown & Unnecessary vs Necessary
  const categoryTotals: Record<string, number> = {}
  let unnecessaryTotal = 0
  let necessaryTotal = 0

  for (const row of recentBankTx) {
    const m = moment(row.date)
    const bucket = monthMap.get(`${Number(m.format('jYYYY'))}-${Number(m.format('jMM'))}`)
    if (bucket) {
      if (row.type === 'income') bucket.income += row.amount
      else if (row.type === 'expense') bucket.expense += row.amount
    }

    if (row.type === 'expense' && row.date >= currentMonthStart && row.date <= currentMonthEnd) {
      const cat = row.category || 'other'
      categoryTotals[cat] = (categoryTotals[cat] || 0) + row.amount
      if (row.isUnnecessary) unnecessaryTotal += row.amount
      else necessaryTotal += row.amount
    }
  }

  for (const row of recentCashTx) {
    const m = moment(row.date)
    const bucket = monthMap.get(`${Number(m.format('jYYYY'))}-${Number(m.format('jMM'))}`)
    if (bucket) {
      if (row.type === 'income') bucket.income += row.amount
      else if (row.type === 'expense') bucket.expense += row.amount
    }

    if (row.type === 'expense' && row.date >= currentMonthStart && row.date <= currentMonthEnd) {
      const cat = row.category || 'other'
      categoryTotals[cat] = (categoryTotals[cat] || 0) + row.amount
      necessaryTotal += row.amount
    }
  }

  const categoryMap = await buildUserCategoryMap(user.id)

  const categoryBreakdown = Object.entries(categoryTotals)
    .map(([id, amount]) => {
      const meta = categoryMap.get(id)
      return {
        id,
        label: meta?.label || 'سایر موارد',
        color: meta?.color || '#64748b',
        amount
      }
    })
    .sort((a, b) => b.amount - a.amount)

  // 4. Unified Search Results
  const searchResults = [
    ...searchBankRows.map(r => ({
      uid: `bank-${r.id}`,
      source: 'bank' as const,
      accountName: r.bankAccount.name,
      accountIcon: r.bankAccount.icon,
      type: r.type,
      category: r.category,
      amount: r.amount,
      description: r.description,
      date: r.date
    })),
    ...searchCashRows.map(r => ({
      uid: `cash-${r.id}`,
      source: 'cash' as const,
      accountName: 'کیف پول نقدی',
      accountIcon: 'lucide:wallet',
      type: r.type,
      category: r.category,
      amount: r.amount,
      description: r.description,
      date: r.date
    }))
  ]
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 150)

  return {
    netWorth: {
      bankTotal,
      cashTotal,
      cryptoTotal,
      physicalTotal,
      owedToMe,
      iOwe,
      total: netWorth
    },
    monthlySeries,
    categoryBreakdown,
    expenseSplit: {
      necessaryTotal,
      unnecessaryTotal
    },
    searchResults
  }
})
