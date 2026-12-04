<script setup lang="ts">
import moment from 'jalali-moment'
import type { CalendarEvent, CalendarEventCategory, CalendarMonthResponse } from '~/types'
import { getDebtRemainingAmount } from '#shared/utils/debt'
import {
  EVENT_CATEGORY_META,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAYS,
  buildJalaliMonthCells,
  formatJalaliKey,
  getGregorianFullLabel
} from '~/utils/persianCalendar'

const { formatNumber, formatCurrency, toJalali, getPersianDayName } = useFormat()
const toast = useToast()
const { confirm } = useConfirm()

const now = moment()
const todayKey = now.format('jYYYY/jMM/jDD')
const currentYear = ref(Number(now.format('jYYYY')))
const currentMonth = ref(Number(now.format('jMM')))
const selectedKey = ref(todayKey)

const showEventForm = ref(false)
const editingEventId = ref<number | null>(null)
const saving = ref(false)

const form = reactive({
  title: '',
  category: 'personal' as CalendarEventCategory,
  eventTime: '',
  description: ''
})

const { data, status, refresh } = await useFetch<CalendarMonthResponse>('/api/calendar/events', {
  query: computed(() => ({
    year: currentYear.value,
    month: currentMonth.value
  }))
})

const monthGrid = computed(() => buildJalaliMonthCells(currentYear.value, currentMonth.value))

const eventsByDay = computed(() => {
  const map = new Map<string, CalendarEvent[]>()
  for (const ev of data.value?.events || []) {
    const key = toJalali(ev.date)
    const bucket = map.get(key) || []
    bucket.push(ev)
    map.set(key, bucket)
  }
  return map
})

const debtsByDay = computed(() => {
  const map = new Map<string, NonNullable<CalendarMonthResponse['debts']>>()
  for (const debt of data.value?.debts || []) {
    const key = toJalali(debt.date)
    const bucket = map.get(key) || []
    bucket.push(debt)
    map.set(key, bucket)
  }
  return map
})

const selectedCell = computed(() =>
  monthGrid.value.cells.find(cell => cell.key === selectedKey.value) || monthGrid.value.cells[0]!
)

const selectedDayEvents = computed(() => eventsByDay.value.get(selectedCell.value.key) || [])
const selectedDayDebts = computed(() => debtsByDay.value.get(selectedCell.value.key) || [])

function selectMonthFirstOrToday(year: number, month: number) {
  const tYear = Number(moment().format('jYYYY'))
  const tMonth = Number(moment().format('jMM'))
  if (year === tYear && month === tMonth) {
    selectedKey.value = todayKey
  } else {
    selectedKey.value = formatJalaliKey(year, month, 1)
  }
}

function prevMonth() {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  selectMonthFirstOrToday(currentYear.value, currentMonth.value)
}

function nextMonth() {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  selectMonthFirstOrToday(currentYear.value, currentMonth.value)
}

function goToToday() {
  const m = moment()
  currentYear.value = Number(m.format('jYYYY'))
  currentMonth.value = Number(m.format('jMM'))
  selectedKey.value = m.format('jYYYY/jMM/jDD')
}

function openNewEventForm() {
  editingEventId.value = null
  form.title = ''
  form.category = 'personal'
  form.eventTime = ''
  form.description = ''
  showEventForm.value = true
}

function openEditEvent(ev: CalendarEvent) {
  editingEventId.value = ev.id
  form.title = ev.title
  form.category = ev.category
  form.eventTime = ev.eventTime || ''
  form.description = ev.description || ''
  showEventForm.value = true
}

function cancelEventForm() {
  showEventForm.value = false
  editingEventId.value = null
}

async function saveEvent() {
  const title = form.title.trim()
  if (!title) {
    toast.error('عنوان رویداد را وارد کنید')
    return
  }

  saving.value = true
  try {
    const isoDate = selectedCell.value.gDate.toISOString()
    if (editingEventId.value) {
      await $fetch(`/api/calendar/events/${editingEventId.value}`, {
        method: 'PATCH',
        body: {
          title,
          category: form.category,
          eventTime: form.eventTime.trim() || null,
          description: form.description.trim() || null
        }
      })
      toast.success('رویداد ویرایش شد')
    } else {
      await $fetch('/api/calendar/events', {
        method: 'POST',
        body: {
          title,
          category: form.category,
          eventTime: form.eventTime.trim() || null,
          description: form.description.trim() || null,
          date: isoDate
        }
      })
      toast.success('رویداد در تقویم ثبت شد')
    }
    cancelEventForm()
    await refresh()
  } catch (e: any) {
    toast.error(e.data?.statusMessage || 'خطا در ذخیره رویداد')
  } finally {
    saving.value = false
  }
}

async function toggleEventDone(ev: CalendarEvent) {
  try {
    await $fetch(`/api/calendar/events/${ev.id}`, {
      method: 'PATCH',
      body: { isDone: !ev.isDone }
    })
    await refresh()
  } catch {
    toast.error('خطا در تغییر وضعیت رویداد')
  }
}

async function deleteEvent(id: number) {
  const confirmed = await confirm({
    title: 'حذف رویداد',
    message: 'آیا از حذف این رویداد از تقویم مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!confirmed) return
  try {
    await $fetch(`/api/calendar/events/${id}`, { method: 'DELETE' })
    toast.success('رویداد حذف شد')
    await refresh()
  } catch {
    toast.error('خطا در حذف رویداد')
  }
}

function jumpToEventDay(dateStr: string) {
  selectedKey.value = toJalali(dateStr)
}
</script>

<template>
  <div class="page-shell">
    <!-- Top Classic Header Toolbar -->
    <header class="surface flex flex-col gap-3 p-3.5 lg:flex-row lg:items-center lg:justify-between">
      <div>
        <h1 class="page-heading">تقویم کامل شمسی و رویدادها</h1>
        <p class="page-kicker">نمایش هم‌زمان تاریخ شمسی، میلادی و قمری، مناسبت‌های رسمی و یادآورهای شخصی</p>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <div class="inline-flex h-9 items-center rounded-[4px] border border-[#9db6d4] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-900 px-1 gap-1">
          <button @click="prevMonth" class="icon-button h-7 w-7" title="ماه قبل">
            <Icon name="lucide:chevron-right" class="h-4 w-4" />
          </button>

          <select
            v-model.number="currentMonth"
            @change="selectMonthFirstOrToday(currentYear, currentMonth)"
            class="bg-transparent text-xs font-bold text-[#14335c] dark:text-slate-200 outline-none cursor-pointer px-1"
          >
            <option v-for="(name, idx) in JALALI_MONTH_NAMES" :key="name" :value="idx + 1" class="dark:bg-slate-900">
              {{ name }}
            </option>
          </select>

          <input
            v-model.number="currentYear"
            type="number"
            min="1350"
            max="1450"
            class="w-16 rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-0.5 text-center font-mono text-xs font-bold text-[#14335c] dark:text-white outline-none"
          />

          <button @click="nextMonth" class="icon-button h-7 w-7" title="ماه بعد">
            <Icon name="lucide:chevron-left" class="h-4 w-4" />
          </button>
        </div>

        <button @click="goToToday" class="secondary-button">
          <Icon name="lucide:calendar-check-2" class="h-4 w-4 text-[#2c5d9b] dark:text-primary-400" />
          امروز
        </button>

        <button @click="openNewEventForm" class="primary-button">
          <Icon name="lucide:plus" class="h-4 w-4" />
          رویداد جدید
        </button>
      </div>
    </header>

    <!-- Main Calendar + Day Inspector Grid -->
    <section class="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <!-- Monthly Grid (8 cols) -->
      <div class="classic-panel xl:col-span-8">
        <div class="classic-panel-header">
          <div class="flex items-center gap-2">
            <Icon name="lucide:calendar-days" class="h-4 w-4 text-amber-300" />
            <span>{{ JALALI_MONTH_NAMES[currentMonth - 1] }} {{ formatNumber(currentYear) }}</span>
          </div>
          <span class="font-mono text-[11px] text-[#d7e6f9]" dir="ltr">{{ monthGrid.gregorianSpan }}</span>
        </div>

        <!-- Weekday Strip -->
        <div class="grid grid-cols-7 border-b border-[#c5d4e8] dark:border-slate-800 bg-[#eef4fb] dark:bg-[#0f1828] text-center text-[11px] sm:text-xs font-extrabold">
          <div
            v-for="(dayName, idx) in JALALI_WEEKDAYS"
            :key="dayName"
            class="py-2 border-l last:border-l-0 border-[#d4e0ee] dark:border-slate-800"
            :class="idx === 6 ? 'text-rose-700 dark:text-rose-400' : 'text-[#14335c] dark:text-slate-300'"
          >
            {{ dayName }}
          </div>
        </div>

        <!-- Day Cells -->
        <div class="grid grid-cols-7 bg-[#d4e0ee] dark:bg-slate-800 gap-px">
          <div
            v-for="n in monthGrid.leadingEmpty"
            :key="`lead-${n}`"
            class="min-h-16 sm:min-h-24 bg-[#f7f9fc] dark:bg-[#0d1522]"
          />

          <button
            v-for="cell in monthGrid.cells"
            :key="cell.key"
            type="button"
            @click="selectedKey = cell.key"
            class="relative flex min-h-16 sm:min-h-24 flex-col justify-between p-1.5 sm:p-2 text-right transition-colors focus:z-10"
            :class="[
              selectedCell.key === cell.key
                ? 'bg-[#dce8f7] dark:bg-[#1d3354] ring-2 ring-inset ring-[#2c5d9b] dark:ring-primary-400'
                : cell.isToday
                  ? 'bg-amber-50/90 dark:bg-amber-950/30 hover:bg-amber-100/70'
                  : 'bg-white dark:bg-[#121c2e] hover:bg-[#f4f8fd] dark:hover:bg-slate-800/70'
            ]"
          >
            <div class="flex w-full items-start justify-between gap-1">
              <span
                class="inline-flex h-6 min-w-6 items-center justify-center rounded-[3px] px-1 text-xs sm:text-sm font-extrabold"
                :class="[
                  cell.isToday
                    ? 'bg-[#2c5d9b] text-white'
                    : cell.isHoliday
                      ? 'text-rose-600 dark:text-rose-400'
                      : 'text-[#14335c] dark:text-slate-100'
                ]"
              >
                {{ formatNumber(cell.jDay) }}
              </span>
              <span class="hidden sm:inline font-mono text-[10px] font-semibold text-slate-400 dark:text-slate-500" dir="ltr">
                {{ cell.gDay }} {{ cell.gMonthShort }}
              </span>
            </div>

            <!-- Occasion / Event indicators -->
            <div class="mt-1 space-y-0.5 w-full overflow-hidden">
              <p
                v-if="cell.occasions.length"
                class="hidden sm:block truncate rounded-[2px] px-1 py-0.5 text-[10px] font-bold"
                :class="cell.occasions.some(o => o.isHoliday)
                  ? 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'"
              >
                {{ cell.occasions[0]?.title }}
              </p>

              <div class="flex flex-wrap items-center gap-1 pt-0.5">
                <span
                  v-if="cell.occasions.length"
                  class="sm:hidden h-1.5 w-1.5 rounded-full"
                  :class="cell.occasions.some(o => o.isHoliday) ? 'bg-rose-600' : 'bg-slate-400'"
                />
                <span
                  v-for="ev in (eventsByDay.get(cell.key) || []).slice(0, 3)"
                  :key="ev.id"
                  class="h-1.5 w-1.5 rounded-full"
                  :class="EVENT_CATEGORY_META[ev.category]?.dotClass || 'bg-sky-600'"
                  :title="ev.title"
                />
                <span
                  v-if="(debtsByDay.get(cell.key) || []).length"
                  class="h-1.5 w-1.5 rounded-full bg-amber-500"
                  title="سررسید تعهد مالی"
                />
              </div>
            </div>
          </button>

          <div
            v-for="n in monthGrid.trailingEmpty"
            :key="`trail-${n}`"
            class="min-h-16 sm:min-h-24 bg-[#f7f9fc] dark:bg-[#0d1522]"
          />
        </div>

        <!-- Legend Bar -->
        <div class="flex flex-wrap items-center gap-4 border-t border-[#c5d4e8] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828] px-3.5 py-2 text-[11px] font-bold text-[#516680] dark:text-slate-400">
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2.5 w-2.5 rounded-[2px] bg-[#2c5d9b]" />
            امروز
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2.5 w-2.5 rounded-full bg-rose-600" />
            تعطیل رسمی / جمعه
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2.5 w-2.5 rounded-full bg-sky-600" />
            رویداد شخصی
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="h-2.5 w-2.5 rounded-full bg-amber-500" />
            سررسید بدهی/طلب
          </span>
        </div>
      </div>

      <!-- Selected Day Inspector (4 cols) -->
      <div class="space-y-4 xl:col-span-4">
        <div class="classic-panel">
          <div class="classic-panel-header">
            <span>جزئیات روز انتخاب‌شده</span>
            <span
              v-if="selectedCell.isHoliday"
              class="rounded-[2px] bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold text-white"
            >
              تعطیل
            </span>
          </div>

          <div class="p-4 space-y-3">
            <!-- Three Calendar Dates -->
            <div class="rounded-[3px] border border-[#b6c7dc] dark:border-slate-700 bg-[#f4f8fd] dark:bg-slate-900 p-3 space-y-1.5">
              <p class="text-sm font-extrabold text-[#14335c] dark:text-white">
                {{ getPersianDayName(selectedCell.gDate) }}، {{ formatNumber(selectedCell.jDay) }} {{ JALALI_MONTH_NAMES[selectedCell.jMonth - 1] }} {{ formatNumber(selectedCell.jYear) }}
              </p>
              <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold text-[#516680] dark:text-slate-400">
                <span>قمری: {{ selectedCell.hijriLabel }}</span>
                <span class="font-mono" dir="ltr">{{ getGregorianFullLabel(selectedCell.gDate) }}</span>
              </div>
            </div>

            <!-- Official Occasions -->
            <div>
              <p class="mb-1.5 text-xs font-bold text-[#14335c] dark:text-slate-200">مناسبت‌های تقویم:</p>
              <div v-if="selectedCell.occasions.length" class="space-y-1.5">
                <div
                  v-for="occ in selectedCell.occasions"
                  :key="occ.title"
                  class="flex items-center justify-between gap-2 rounded-[3px] border px-2.5 py-2 text-xs font-bold"
                  :class="occ.isHoliday
                    ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300'
                    : 'border-[#d4e0ee] dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300'"
                >
                  <span>{{ occ.title }}</span>
                  <span v-if="occ.isHoliday" class="shrink-0 text-[10px]">تعطیل رسمی</span>
                </div>
              </div>
              <p v-else class="text-xs text-[#516680] dark:text-slate-400">مناسبت رسمی خاصی برای این روز ثبت نشده است.</p>
            </div>

            <!-- Financial Due Dates -->
            <div v-if="selectedDayDebts.length" class="border-t border-[#d4e0ee] dark:border-slate-800 pt-3">
              <div class="mb-1.5 flex items-center justify-between">
                <p class="text-xs font-bold text-[#14335c] dark:text-slate-200">سررسید تعهدات مالی:</p>
                <NuxtLink to="/debts" class="text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400 hover:underline">بدهی‌ها &larr;</NuxtLink>
              </div>
              <div class="space-y-1.5">
                <div
                  v-for="debt in selectedDayDebts"
                  :key="debt.id"
                  class="flex items-center justify-between gap-2 rounded-[3px] border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 px-2.5 py-1.5 text-xs"
                >
                  <span class="font-bold text-amber-900 dark:text-amber-200">
                    {{ debt.type === 'I_OWE' ? 'بدهی به' : 'طلب از' }} {{ debt.person }}
                  </span>
                  <span class="money font-extrabold text-amber-800 dark:text-amber-300">
                    {{ formatCurrency(debt.status === 'pending' ? getDebtRemainingAmount(debt) : debt.amount) }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Personal Events Header + Quick Form -->
            <div class="border-t border-[#d4e0ee] dark:border-slate-800 pt-3">
              <div class="mb-2 flex items-center justify-between">
                <p class="text-xs font-bold text-[#14335c] dark:text-slate-200">رویدادها و یادآورهای من ({{ selectedDayEvents.length }})</p>
                <button
                  v-if="!showEventForm"
                  @click="openNewEventForm"
                  class="text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400 hover:underline"
                >
                  + افزودن رویداد
                </button>
              </div>

              <!-- Quick Create / Edit Form -->
              <form v-if="showEventForm" @submit.prevent="saveEvent" class="mb-3 space-y-2.5 rounded-[4px] border border-[#9db6d4] dark:border-slate-700 bg-[#f6f9fd] dark:bg-slate-900 p-3">
                <p class="text-xs font-extrabold text-[#14335c] dark:text-white">
                  {{ editingEventId ? 'ویرایش رویداد' : 'ثبت رویداد جدید برای این روز' }}
                </p>

                <input
                  v-model="form.title"
                  type="text"
                  class="form-control text-xs font-bold"
                  placeholder="عنوان رویداد (مثلاً: پرداخت قسط، جلسه، تولد...)"
                  autofocus
                />

                <div class="grid grid-cols-2 gap-2">
                  <select v-model="form.category" class="form-control text-xs font-bold">
                    <option v-for="(meta, key) in EVENT_CATEGORY_META" :key="key" :value="key" class="dark:bg-slate-900">
                      {{ meta.label }}
                    </option>
                  </select>
                  <input
                    v-model="form.eventTime"
                    type="text"
                    dir="ltr"
                    class="form-control text-center font-mono text-xs"
                    placeholder="ساعت (مثلاً 14:30)"
                  />
                </div>

                <input
                  v-model="form.description"
                  type="text"
                  class="form-control text-xs"
                  placeholder="توضیحات اختیاری..."
                />

                <div class="flex items-center justify-end gap-2">
                  <button type="button" @click="cancelEventForm" class="secondary-button min-h-8 px-3 py-1 text-xs">انصراف</button>
                  <button type="submit" :disabled="saving" class="primary-button min-h-8 px-3 py-1 text-xs">
                    {{ saving ? 'در حال ذخیره...' : (editingEventId ? 'ذخیره تغییرات' : 'ثبت رویداد') }}
                  </button>
                </div>
              </form>

              <!-- Day Events List -->
              <div v-if="selectedDayEvents.length" class="space-y-2">
                <div
                  v-for="ev in selectedDayEvents"
                  :key="ev.id"
                  class="rounded-[3px] border border-[#c5d4e8] dark:border-slate-700 bg-white dark:bg-[#121c2e] p-2.5 transition"
                  :class="ev.isDone ? 'opacity-65' : ''"
                >
                  <div class="flex items-start justify-between gap-2">
                    <div class="flex items-start gap-2 min-w-0">
                      <button
                        type="button"
                        @click="toggleEventDone(ev)"
                        class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-[2px] border transition"
                        :class="ev.isDone
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-[#8aa1bd] dark:border-slate-600 hover:border-[#2c5d9b]'"
                        title="تغییر وضعیت انجام"
                      >
                        <Icon v-if="ev.isDone" name="lucide:check" class="h-3 w-3" />
                      </button>
                      <div class="min-w-0">
                        <p class="break-words text-xs font-bold text-[#14335c] dark:text-white" :class="ev.isDone ? 'line-through' : ''">
                          {{ ev.title }}
                        </p>
                        <div class="mt-1 flex flex-wrap items-center gap-1.5">
                          <span class="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-bold" :class="EVENT_CATEGORY_META[ev.category]?.badgeClass">
                            {{ EVENT_CATEGORY_META[ev.category]?.label || 'شخصی' }}
                          </span>
                          <span v-if="ev.eventTime" class="font-mono text-[10px] font-bold text-[#516680] dark:text-slate-400" dir="ltr">
                            {{ ev.eventTime }}
                          </span>
                        </div>
                        <p v-if="ev.description" class="mt-1 text-[11px] text-[#516680] dark:text-slate-400">{{ ev.description }}</p>
                      </div>
                    </div>

                    <div class="flex items-center gap-0.5 shrink-0">
                      <button @click="openEditEvent(ev)" class="icon-button h-7 w-7" title="ویرایش">
                        <Icon name="lucide:pencil" class="h-3.5 w-3.5" />
                      </button>
                      <button @click="deleteEvent(ev.id)" class="icon-button h-7 w-7 hover:bg-rose-50 hover:text-rose-600" title="حذف">
                        <Icon name="lucide:trash-2" class="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <p v-else-if="!showEventForm" class="rounded-[3px] border border-dashed border-[#c5d4e8] dark:border-slate-700 p-3 text-center text-xs text-[#516680] dark:text-slate-400">
                رویدادی برای این روز ثبت نشده است.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Month Events Summary Table -->
    <section class="classic-panel">
      <div class="classic-panel-header">
        <span>فهرست رویدادهای ثبت‌شده در {{ JALALI_MONTH_NAMES[currentMonth - 1] }} {{ formatNumber(currentYear) }}</span>
        <span class="text-[11px] text-[#d7e6f9]">{{ data?.events?.length || 0 }} رویداد</span>
      </div>

      <div v-if="status === 'pending'" class="p-6 text-center text-xs text-[#516680]">در حال دریافت رویدادهای ماه...</div>
      <div v-else-if="data?.events?.length" class="divide-y divide-[#d4e0ee] dark:divide-slate-800">
        <button
          v-for="ev in data.events"
          :key="ev.id"
          type="button"
          @click="jumpToEventDay(ev.date)"
          class="flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-right hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40 transition-colors"
        >
          <div class="flex items-center gap-3 min-w-0">
            <span class="h-2.5 w-2.5 shrink-0 rounded-full" :class="EVENT_CATEGORY_META[ev.category]?.dotClass || 'bg-sky-600'" />
            <div class="min-w-0">
              <p class="truncate text-xs font-bold text-[#14335c] dark:text-white" :class="ev.isDone ? 'line-through opacity-60' : ''">
                {{ ev.title }}
              </p>
              <p v-if="ev.description" class="truncate text-[11px] text-[#516680] dark:text-slate-400">{{ ev.description }}</p>
            </div>
          </div>

          <div class="flex items-center gap-2 text-xs">
            <span class="rounded-[2px] border px-1.5 py-0.5 text-[10px] font-bold" :class="EVENT_CATEGORY_META[ev.category]?.badgeClass">
              {{ EVENT_CATEGORY_META[ev.category]?.label || 'شخصی' }}
            </span>
            <span class="font-bold text-[#2c5d9b] dark:text-primary-400">
              {{ getPersianDayName(ev.date) }}، {{ toJalali(ev.date) }}
            </span>
            <span v-if="ev.eventTime" class="font-mono text-[11px] text-[#516680]" dir="ltr">{{ ev.eventTime }}</span>
          </div>
        </button>
      </div>
      <div v-else class="p-6 text-center text-xs text-[#516680] dark:text-slate-400">
        هنوز رویدادی در این ماه ثبت نشده است. روی یک روز کلیک کنید و رویداد خود را اضافه کنید.
      </div>
    </section>
  </div>
</template>
