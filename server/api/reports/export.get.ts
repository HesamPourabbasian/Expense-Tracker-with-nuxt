import moment from 'jalali-moment'
import prisma from '~~/server/utils/prisma'
import { buildUserCategoryMap } from '~~/server/utils/categories'

function escapeCsvCell(raw: string | number | null | undefined): string {
  const str = String(raw ?? '')
  const safe = /^[=+\-@\t\r]/.test(str) && !/^-\d+(\.\d+)?$/.test(str) ? `'${str}` : str
  return `"${safe.replace(/"/g, '""')}"`
}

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

  const [bankRows, cashRows] = await Promise.all([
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
          include: { bankAccount: { select: { name: true } } },
          orderBy: { date: 'desc' },
          take: 2000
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
          take: 2000
        })
  ])

  const categoryMap = await buildUserCategoryMap(user.id)

  const combined = [
    ...bankRows.map(r => ({
      date: r.date,
      source: r.bankAccount.name,
      type: r.type,
      category: (r.category ? categoryMap.get(r.category)?.label : null) || '-',
      amount: r.amount,
      description: r.description || ''
    })),
    ...cashRows.map(r => ({
      date: r.date,
      source: 'کیف پول نقدی',
      type: r.type,
      category: (r.category ? categoryMap.get(r.category)?.label : null) || '-',
      amount: r.amount,
      description: r.description || ''
    }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime())

  const typeLabel: Record<string, string> = {
    income: 'درآمد',
    expense: 'هزینه',
    transfer: 'انتقال وجه',
    balance: 'تنظیم موجودی'
  }

  const header = ['تاریخ شمسی', 'منبع / حساب', 'نوع', 'دسته‌بندی', 'مبلغ (ریال)', 'توضیحات']
  const lines = [
    header.map(escapeCsvCell).join(','),
    ...combined.map(row => [
      escapeCsvCell(moment(row.date).format('jYYYY/jMM/jDD')),
      escapeCsvCell(row.source),
      escapeCsvCell(typeLabel[row.type] || row.type),
      escapeCsvCell(row.category),
      escapeCsvCell(row.amount),
      escapeCsvCell(row.description)
    ].join(','))
  ]

  const stamp = new Date().toISOString().slice(0, 10)
  setResponseHeaders(event, {
    'Content-Type': 'text/csv; charset=utf-8',
    'Content-Disposition': `attachment; filename="kharjyar-transactions-${stamp}.csv"`
  })

  return `\uFEFF${lines.join('\r\n')}`
})
