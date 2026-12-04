<script setup lang="ts">
const date = ref('')
const time = ref('')

const dateFormatter = new Intl.DateTimeFormat('fa-IR-u-ca-persian', {
  timeZone: 'Asia/Tehran',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
})

const timeFormatter = new Intl.DateTimeFormat('fa-IR', {
  timeZone: 'Asia/Tehran',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false
})

function updateTime() {
  const now = new Date()
  time.value = timeFormatter.format(now)
}

function updateDate() {
  const now = new Date()
  const parts = dateFormatter.formatToParts(now)
  const get = (type: string) => parts.find(p => p.type === type)?.value || ''
  const weekday = get('weekday')
  const day = get('day')
  const month = get('month')
  const year = get('year')
  date.value = weekday && day && month && year
    ? `${weekday} ${day} ${month} ${year}`
    : dateFormatter.format(now)
}

let timer: ReturnType<typeof setInterval> | undefined
let dateTimer: ReturnType<typeof setInterval> | undefined

updateDate()
updateTime()

onMounted(() => {
  timer = setInterval(updateTime, 1000)
  dateTimer = setInterval(updateDate, 60000)
})

onUnmounted(() => {
  clearInterval(timer)
  clearInterval(dateTimer)
})
</script>

<template>
  <div class="fixed inset-x-0 top-0 z-[60] flex h-9 items-center justify-center border-b border-[#1d4273] bg-gradient-to-b from-[#5d8fd0] via-[#3c70b4] to-[#295896] dark:from-[#1b3356] dark:via-[#152845] dark:to-[#0f1e35] px-4 text-white shadow-xs [contain:strict] [isolation:isolate] print:hidden">
    <div class="flex w-full max-w-7xl items-center justify-between gap-3 text-xs">
      <div class="flex items-center gap-2 font-bold text-white">
        <span class="inline-flex h-2 w-2 rounded-full bg-amber-300 ring-2 ring-white/30" />
        <span>سامانه یکپارچه مالی خرج‌یار</span>
      </div>
      <div class="flex min-w-0 items-center gap-2 sm:gap-3 text-xs">
        <span class="truncate text-[#e2eefb] font-medium">{{ date || 'در حال دریافت...' }}</span>
        <span class="text-white/40">|</span>
        <time class="shrink-0 font-mono font-bold tracking-wider text-amber-200 tabular-nums" dir="ltr">{{ time || '--:--:--' }}</time>
      </div>
    </div>
  </div>
</template>
