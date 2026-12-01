import moment from 'jalali-moment'
import type { CalendarEventCategory } from '~/types'

export interface CalendarOccasion {
  title: string
  isHoliday: boolean
  kind: 'national' | 'religious' | 'cultural'
}

export interface CalendarDayCell {
  key: string
  jYear: number
  jMonth: number
  jDay: number
  gDate: Date
  gDay: number
  gMonthShort: string
  hijriLabel: string
  isFriday: boolean
  isToday: boolean
  isHoliday: boolean
  occasions: CalendarOccasion[]
}

export const JALALI_WEEKDAYS = [
  'شنبه',
  'یکشنبه',
  'دوشنبه',
  'سه‌شنبه',
  'چهارشنبه',
  'پنج‌شنبه',
  'جمعه'
] as const

export const JALALI_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
] as const

export const EVENT_CATEGORY_META: Record<CalendarEventCategory, { label: string; badgeClass: string; dotClass: string }> = {
  personal: {
    label: 'شخصی',
    badgeClass: 'border-sky-200 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/60 text-sky-800 dark:text-sky-300',
    dotClass: 'bg-sky-600'
  },
  finance: {
    label: 'مالی و سررسید',
    badgeClass: 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300',
    dotClass: 'bg-amber-600'
  },
  work: {
    label: 'کاری و جلسه',
    badgeClass: 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-300',
    dotClass: 'bg-indigo-600'
  },
  celebration: {
    label: 'تولد و مناسبت',
    badgeClass: 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300',
    dotClass: 'bg-emerald-600'
  }
}

const JALALI_OCCASIONS: Record<string, CalendarOccasion[]> = {
  '1/1': [{ title: 'جشن نوروز و آغاز سال نو', isHoliday: true, kind: 'national' }],
  '1/2': [{ title: 'عید نوروز', isHoliday: true, kind: 'national' }],
  '1/3': [{ title: 'عید نوروز', isHoliday: true, kind: 'national' }],
  '1/4': [{ title: 'عید نوروز', isHoliday: true, kind: 'national' }],
  '1/12': [{ title: 'روز جمهوری اسلامی ایران', isHoliday: true, kind: 'national' }],
  '1/13': [{ title: 'روز طبیعت (سیزده‌بدر)', isHoliday: true, kind: 'national' }],
  '2/1': [{ title: 'روز بزرگداشت سعدی', isHoliday: false, kind: 'cultural' }],
  '2/12': [{ title: 'روز معلم', isHoliday: false, kind: 'cultural' }],
  '2/25': [{ title: 'روز بزرگداشت فردوسی و پاسداشت زبان فارسی', isHoliday: false, kind: 'cultural' }],
  '2/28': [{ title: 'روز بزرگداشت حکیم عمر خیام', isHoliday: false, kind: 'cultural' }],
  '3/14': [{ title: 'رحلت امام خمینی (ره)', isHoliday: true, kind: 'national' }],
  '3/15': [{ title: 'قیام ۱۵ خرداد', isHoliday: true, kind: 'national' }],
  '4/10': [{ title: 'جشن تیرگان', isHoliday: false, kind: 'cultural' }],
  '5/17': [{ title: 'روز خبرنگار', isHoliday: false, kind: 'cultural' }],
  '6/27': [{ title: 'روز بزرگداشت شهریار و روز شعر و ادب فارسی', isHoliday: false, kind: 'cultural' }],
  '7/8': [{ title: 'روز بزرگداشت مولوی', isHoliday: false, kind: 'cultural' }],
  '7/16': [{ title: 'جشن مهرگان', isHoliday: false, kind: 'cultural' }],
  '7/20': [{ title: 'روز بزرگداشت حافظ', isHoliday: false, kind: 'cultural' }],
  '8/13': [{ title: 'روز دانش‌آموز', isHoliday: false, kind: 'cultural' }],
  '9/16': [{ title: 'روز دانشجو', isHoliday: false, kind: 'cultural' }],
  '9/25': [{ title: 'روز پژوهش', isHoliday: false, kind: 'cultural' }],
  '9/30': [{ title: 'شب یلدا (جشن چله)', isHoliday: false, kind: 'cultural' }],
  '10/10': [{ title: 'جشن سده', isHoliday: false, kind: 'cultural' }],
  '11/22': [{ title: 'پیروزی انقلاب اسلامی', isHoliday: true, kind: 'national' }],
  '11/29': [{ title: 'جشن سپندارمذگان', isHoliday: false, kind: 'cultural' }],
  '12/29': [{ title: 'روز ملی شدن صنعت نفت ایران', isHoliday: true, kind: 'national' }]
}

const ISLAMIC_OCCASIONS: Record<string, CalendarOccasion[]> = {
  '1/9': [{ title: 'تاسوعای حسینی', isHoliday: true, kind: 'religious' }],
  '1/10': [{ title: 'عاشورای حسینی', isHoliday: true, kind: 'religious' }],
  '2/20': [{ title: 'اربعین حسینی', isHoliday: true, kind: 'religious' }],
  '2/28': [{ title: 'رحلت پیامبر اکرم (ص) و شهادت امام حسن مجتبی (ع)', isHoliday: true, kind: 'religious' }],
  '2/30': [{ title: 'شهادت امام رضا (ع)', isHoliday: true, kind: 'religious' }],
  '3/8': [{ title: 'شهادت امام حسن عسکری (ع)', isHoliday: true, kind: 'religious' }],
  '3/17': [{ title: 'میلاد پیامبر اکرم (ص) و امام جعفر صادق (ع)', isHoliday: true, kind: 'religious' }],
  '6/3': [{ title: 'شهادت حضرت فاطمه زهرا (س)', isHoliday: true, kind: 'religious' }],
  '7/13': [{ title: 'ولادت امام علی (ع) و روز پدر', isHoliday: true, kind: 'religious' }],
  '7/27': [{ title: 'مبعث پیامبر اکرم (ص)', isHoliday: true, kind: 'religious' }],
  '8/15': [{ title: 'ولادت حضرت مهدی (عج) - نیمه شعبان', isHoliday: true, kind: 'religious' }],
  '9/21': [{ title: 'شهادت امام علی (ع)', isHoliday: true, kind: 'religious' }],
  '10/1': [{ title: 'عید سعید فطر', isHoliday: true, kind: 'religious' }],
  '10/2': [{ title: 'تعطیل عید سعید فطر', isHoliday: true, kind: 'religious' }],
  '10/25': [{ title: 'شهادت امام جعفر صادق (ع)', isHoliday: true, kind: 'religious' }],
  '12/10': [{ title: 'عید سعید قربان', isHoliday: true, kind: 'religious' }],
  '12/18': [{ title: 'عید سعید غدیر خم', isHoliday: true, kind: 'religious' }]
}

const hijriPartsFormatter = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric'
})

const hijriFaFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-islamic-umalqura', {
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})

const gregorianShortMonthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short'
})

const gregorianFullFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})

export function formatJalaliKey(jYear: number, jMonth: number, jDay: number): string {
  return `${jYear}/${String(jMonth).padStart(2, '0')}/${String(jDay).padStart(2, '0')}`
}

export function getGregorianFullLabel(date: Date): string {
  return gregorianFullFormatter.format(date)
}

export function getIslamicInfo(date: Date): { month: number; day: number; formatted: string } {
  const parts = hijriPartsFormatter.formatToParts(date)
  const month = Number(parts.find(p => p.type === 'month')?.value || 0)
  const day = Number(parts.find(p => p.type === 'day')?.value || 0)
  return {
    month,
    day,
    formatted: hijriFaFormatter.format(date)
  }
}

export function buildJalaliMonthCells(jYear: number, jMonth: number): {
  leadingEmpty: number
  cells: CalendarDayCell[]
  trailingEmpty: number
  gregorianSpan: string
} {
  const daysCount = moment.jDaysInMonth(jYear, jMonth - 1)
  const firstDayDate = moment(`${jYear}/${jMonth}/1`, 'jYYYY/jM/jD').startOf('day').toDate()
  const leadingEmpty = (firstDayDate.getDay() + 1) % 7
  const todayKey = moment().format('jYYYY/jMM/jDD')

  const cells: CalendarDayCell[] = []
  for (let day = 1; day <= daysCount; day++) {
    const gDate = moment(`${jYear}/${jMonth}/${day}`, 'jYYYY/jM/jD').startOf('day').toDate()
    const key = formatJalaliKey(jYear, jMonth, day)
    const weekdayIdx = (gDate.getDay() + 1) % 7
    const isFriday = weekdayIdx === 6
    const hijri = getIslamicInfo(gDate)
    const occasions = [
      ...(JALALI_OCCASIONS[`${jMonth}/${day}`] || []),
      ...(ISLAMIC_OCCASIONS[`${hijri.month}/${hijri.day}`] || [])
    ]
    const isHoliday = isFriday || occasions.some(item => item.isHoliday)

    cells.push({
      key,
      jYear,
      jMonth,
      jDay: day,
      gDate,
      gDay: gDate.getDate(),
      gMonthShort: gregorianShortMonthFormatter.format(gDate),
      hijriLabel: hijri.formatted,
      isFriday,
      isToday: key === todayKey,
      isHoliday,
      occasions
    })
  }

  const totalSlots = leadingEmpty + daysCount
  const trailingEmpty = totalSlots % 7 === 0 ? 0 : 7 - (totalSlots % 7)

  const firstCell = cells[0]
  const lastCell = cells[cells.length - 1]
  let gregorianSpan = ''
  if (firstCell && lastCell) {
    const startFmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(firstCell.gDate)
    const endFmt = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric' }).format(lastCell.gDate)
    gregorianSpan = startFmt === endFmt ? startFmt : `${firstCell.gMonthShort} – ${endFmt}`
  }

  return {
    leadingEmpty,
    cells,
    trailingEmpty,
    gregorianSpan
  }
}
