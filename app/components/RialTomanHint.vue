<script setup lang="ts">
const props = withDefaults(defineProps<{
  amount: unknown
  allowZero?: boolean
}>(), {
  allowZero: false
})

const { formatToman } = useFormat()

const validAmount = computed<number | null>(() => {
  if (typeof props.amount !== 'number' || Number.isNaN(props.amount) || !Number.isFinite(props.amount)) {
    return null
  }
  if (props.allowZero ? props.amount >= 0 : props.amount > 0) {
    return props.amount
  }
  return null
})
</script>

<template>
  <p
    v-if="validAmount !== null"
    class="mt-1 flex items-center justify-between gap-2 text-[11px] font-semibold text-[#516680] dark:text-slate-400"
  >
    <span>معادل تومانی:</span>
    <bdi class="money font-bold text-[#2c5d9b] dark:text-primary-400">{{ formatToman(validAmount) }}</bdi>
  </p>
</template>
