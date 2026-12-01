<script setup lang="ts">
const { state, resolveConfirm } = useConfirm()

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && state.value.isOpen) {
    resolveConfirm(false)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="confirm-dialog">
      <div
        v-if="state.isOpen"
        class="modal-backdrop z-[90]"
        role="dialog"
        aria-modal="true"
        @click.self="resolveConfirm(false)"
      >
        <div class="confirm-card my-auto w-full max-w-md overflow-hidden rounded-[6px] border-2 border-[#476e9e] dark:border-slate-700 bg-white dark:bg-[#121c2e] shadow-2xl">
          <!-- Classic Portal Dialog Header -->
          <div class="classic-panel-header">
            <div class="flex items-center gap-2">
              <Icon
                :name="state.tone === 'primary' ? 'lucide:help-circle' : 'lucide:alert-triangle'"
                class="h-4 w-4 shrink-0"
                :class="state.tone === 'danger' ? 'text-rose-200' : (state.tone === 'warning' ? 'text-amber-200' : 'text-[#d7e6f9]')"
              />
              <span>{{ state.title }}</span>
            </div>
            <button
              type="button"
              @click="resolveConfirm(false)"
              class="rounded-[2px] p-0.5 text-[#dce8f7] hover:bg-white/15 hover:text-white transition"
              aria-label="بستن"
            >
              <Icon name="lucide:x" class="h-4 w-4" />
            </button>
          </div>

          <!-- Body -->
          <div class="flex items-start gap-3.5 p-5">
            <div
              class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border"
              :class="state.tone === 'danger'
                ? 'border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400'
                : (state.tone === 'warning'
                  ? 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400'
                  : 'border-[#b6c7dc] dark:border-slate-700 bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400')"
            >
              <Icon
                :name="state.tone === 'danger' ? 'lucide:trash-2' : (state.tone === 'warning' ? 'lucide:alert-triangle' : 'lucide:help-circle')"
                class="h-5 w-5"
              />
            </div>

            <div class="min-w-0 flex-1 pt-0.5">
              <p class="whitespace-pre-line text-xs sm:text-sm font-semibold leading-6 text-[#14335c] dark:text-slate-100">
                {{ state.message }}
              </p>
            </div>
          </div>

          <!-- Classic Inset Action Footer -->
          <div class="flex items-center justify-end gap-2 border-t border-[#d4e0ee] dark:border-slate-800 bg-[#f6f9fd] dark:bg-[#0f1828] px-4 py-3">
            <button
              type="button"
              @click="resolveConfirm(false)"
              class="secondary-button"
            >
              {{ state.cancelLabel }}
            </button>
            <button
              type="button"
              @click="resolveConfirm(true)"
              class="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-[4px] border px-4 py-1.5 text-xs sm:text-sm font-bold text-white shadow-subtle transition-colors duration-150"
              :class="state.tone === 'danger'
                ? 'border-rose-700 bg-gradient-to-b from-rose-500 to-rose-700 hover:from-rose-600 hover:to-rose-800'
                : (state.tone === 'warning'
                  ? 'border-amber-700 bg-gradient-to-b from-amber-500 to-amber-700 hover:from-amber-600 hover:to-amber-800'
                  : 'border-[#214b80] bg-gradient-to-b from-[#4f84c4] to-[#2c5d9b] hover:from-[#4176b6] hover:to-[#245088]')"
            >
              {{ state.confirmLabel }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.confirm-dialog-enter-active,
.confirm-dialog-leave-active {
  transition: opacity 180ms ease;
}

.confirm-dialog-enter-active .confirm-card,
.confirm-dialog-leave-active .confirm-card {
  transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 180ms ease;
}

.confirm-dialog-enter-from,
.confirm-dialog-leave-to {
  opacity: 0;
}

.confirm-dialog-enter-from .confirm-card,
.confirm-dialog-leave-to .confirm-card {
  opacity: 0;
  transform: scale(0.95) translateY(6px);
}
</style>
