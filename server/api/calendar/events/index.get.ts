import moment from 'jalali-moment'
import prisma from '~~/server/utils/prisma'

export default defineEventHandler(async (event) => {
  const user = event.context.user
  const query = getQuery(event)

  const currentYear = Number(moment().format('jYYYY'))
  const currentMonth = Number(moment().format('jMM'))
  const year = Number(query.year) || currentYear
  const month = Number(query.month) || currentMonth

  if (!Number.isInteger(year) || year < 1200 || year > 1600 || !Number.isInteger(month) || month < 1 || month > 12) {
    throw createError({ statusCode: 400, statusMessage: 'سال یا ماه شمسی نامعتبر است' })
  }

  const startOfMonth = moment(`${year}/${month}/1`, 'jYYYY/jM/jD').startOf('day').toDate()
  const nextYear = month === 12 ? year + 1 : year
  const nextMonth = month === 12 ? 1 : month + 1
  const startOfNextMonth = moment(`${nextYear}/${nextMonth}/1`, 'jYYYY/jM/jD').startOf('day').toDate()

  const [events, debts] = await Promise.all([
    prisma.calendarEvent.findMany({
      where: {
        userId: user.id,
        date: { gte: startOfMonth, lt: startOfNextMonth }
      },
      orderBy: [{ date: 'asc' }, { eventTime: 'asc' }, { id: 'asc' }]
    }),
    prisma.debt.findMany({
      where: {
        userId: user.id,
        date: { gte: startOfMonth, lt: startOfNextMonth }
      },
      select: {
        id: true,
        person: true,
        amount: true,
        paidAmount: true,
        type: true,
        status: true,
        date: true
      },
      orderBy: { date: 'asc' }
    })
  ])

  return { events, debts }
})
