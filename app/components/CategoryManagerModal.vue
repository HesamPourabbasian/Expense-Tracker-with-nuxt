<script setup lang="ts">
import { CATEGORY_COLOR_OPTIONS, CATEGORY_ICON_OPTIONS } from '#shared/utils/categories'

const props = withDefaults(defineProps<{
  initialFlow?: 'expense' | 'income'
}>(), {
  initialFlow: 'expense'
})

const emit = defineEmits(['close'])

const { categories, fetchCategories, createCategory, deleteCategory } = useCategories()
const { confirm } = useConfirm()
const toast = useToast()

onKeyStroke('Escape', () => emit('close'))

const activeFlow = ref<'expense' | 'income'>(props.initialFlow)
const form = reactive({
  label: '',
  icon: 'lucide:tag',
  color: '#2d5c9a'
})
const submitting = ref(false)
const deletingId = ref<string | null>(null)
const error = ref('')

onMounted(() => {
  fetchCategories(true)
})

const visibleCategories = computed(() =>
  categories.value.filter(c => c.flow === activeFlow.value || c.flow === 'both')
)

async function handleAdd() {
  error.value = ''
  const trimmed = form.label.trim()
  if (!trimmed) {
    error.value = 'نام دسته‌بندی را وارد کنید'
    return
  }

  submitting.value = true
  try {
    await createCategory({
      label: trimmed,
      flow: activeFlow.value,
      icon: form.icon,
      color: form.color
    })
    form.label = ''
    toast.success('دسته‌بندی جدید اضافه شد')
  } catch (err: any) {
    error.value = err?.data?.statusMessage || 'خطا در افزودن دسته‌بندی'
  } finally {
    submitting.value = false
  }
}

async function handleDelete(id: string, label: string) {
  if (id === 'other') return
  const ok = await confirm({
    title: 'حذف دسته‌بندی',
    message: `آیا از حذف دسته‌بندی «${label}» مطمئن هستید؟ تراکنش‌های ثبت‌شده قبلی حفظ می‌شوند.`,
    confirmLabel: 'حذف شود',
    cancelLabel: 'انصراف',
    tone: 'danger'
  })
  if (!ok) return

  deletingId.value = id
  try {
    await deleteCategory(id)
    toast.success('دسته‌بندی حذف شد')
  } catch (err: any) {
    toast.error(err?.data?.statusMessage || 'خطا در حذف دسته‌بندی')
  } finally {
    deletingId.value = null
  }
}
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]" @click.self="emit('close')">
    <div class="w-full max-w-lg rounded-[3px] border border-[#9cb3cf] dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
      <!-- Header -->
      <div class="flex items-center justify-between border-b border-[#b9cbe0] dark:border-slate-800 bg-gradient-to-b from-[#edf3fb] to-[#dce7f5] dark:from-slate-800 dark:to-slate-900 px-4 py-3">
        <div class="flex items-center gap-2">
          <div class="flex h-7 w-7 items-center justify-center rounded-[2px] border border-[#9bb2ce] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#2c5d9b] dark:text-primary-400">
            <Icon name="lucide:tag" class="h-4 w-4" />
          </div>
          <div>
            <h3 class="text-sm font-extrabold text-[#14335c] dark:text-white">مدیریت دسته‌بندی‌ها</h3>
            <p class="text-[11px] text-[#5c7593] dark:text-slate-400">افزودن یا حذف دسته‌بندی‌های هزینه و درآمد</p>
          </div>
        </div>
        <button
          type="button"
          class="flex h-7 w-7 items-center justify-center rounded-[2px] border border-transparent text-[#5c7593] hover:border-[#b9cbe0] hover:bg-white/70 hover:text-[#14335c] dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          @click="emit('close')"
        >
          <Icon name="lucide:x" class="h-4 w-4" />
        </button>
      </div>

      <div class="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
        <!-- Flow Tabs -->
        <div class="grid grid-cols-2 gap-1 rounded-[2px] border border-[#c3d3e6] dark:border-slate-700 bg-[#f0f5fb] dark:bg-slate-800 p-1">
          <button
            type="button"
            class="rounded-[2px] py-1.5 text-xs font-extrabold transition"
            :class="activeFlow === 'expense'
              ? 'bg-white dark:bg-slate-700 text-[#b91c1c] dark:text-rose-400 shadow-sm border border-[#d6e2f0] dark:border-slate-600'
              : 'text-[#5c7593] dark:text-slate-400 hover:text-[#14335c]'"
            @click="activeFlow = 'expense'"
          >
            دسته‌بندی هزینه‌ها
          </button>
          <button
            type="button"
            class="rounded-[2px] py-1.5 text-xs font-extrabold transition"
            :class="activeFlow === 'income'
              ? 'bg-white dark:bg-slate-700 text-[#059669] dark:text-emerald-400 shadow-sm border border-[#d6e2f0] dark:border-slate-600'
              : 'text-[#5c7593] dark:text-slate-400 hover:text-[#14335c]'"
            @click="activeFlow = 'income'"
          >
            دسته‌بندی درآمدها
          </button>
        </div>

        <!-- Add Form -->
        <form class="rounded-[2px] border border-[#c7d7ea] dark:border-slate-800 bg-[#f8fbff] dark:bg-slate-950/60 p-3 space-y-3" @submit.prevent="handleAdd">
          <div class="flex flex-col sm:flex-row gap-2">
            <input
              v-model="form.label"
              type="text"
              maxlength="40"
              :placeholder="activeFlow === 'expense' ? 'مثلاً: کافه و رستوران، حیوان خانگی...' : 'مثلاً: فروش آنلاین، اجاره...'"
              class="form-control flex-1 text-xs font-bold"
            >
            <button
              type="submit"
              :disabled="submitting"
              class="inline-flex items-center justify-center gap-1.5 rounded-[2px] border border-[#244e86] bg-gradient-to-b from-[#3d72b8] to-[#2c5a98] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm hover:from-[#467ec7] hover:to-[#3163a6] disabled:opacity-60"
            >
              <Icon v-if="submitting" name="lucide:loader-2" class="h-3.5 w-3.5 animate-spin" />
              <Icon v-else name="lucide:plus" class="h-3.5 w-3.5" />
              <span>افزودن</span>
            </button>
          </div>

          <div class="flex flex-wrap items-center justify-between gap-2">
            <!-- Icon Picker -->
            <div class="flex flex-wrap items-center gap-1">
              <button
                v-for="ico in CATEGORY_ICON_OPTIONS"
                :key="ico.id"
                type="button"
                :title="ico.label"
                class="flex h-7 w-7 items-center justify-center rounded-[2px] border transition"
                :class="form.icon === ico.id
                  ? 'border-[#2c5d9b] bg-[#e6effa] text-[#2c5d9b] dark:bg-primary-900/40 dark:text-primary-300'
                  : 'border-[#d3dfed] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#5c7593] dark:text-slate-400 hover:border-[#9cb3cf]'"
                @click="form.icon = ico.id"
              >
                <Icon :name="ico.id" class="h-3.5 w-3.5" />
              </button>
            </div>

            <!-- Color Picker -->
            <div class="flex flex-wrap items-center gap-1.5">
              <button
                v-for="clr in CATEGORY_COLOR_OPTIONS"
                :key="clr"
                type="button"
                class="h-4 w-4 rounded-full border-2 transition"
                :class="form.color === clr ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'"
                :style="{ backgroundColor: clr }"
                @click="form.color = clr"
              />
            </div>
          </div>

          <p v-if="error" class="text-[11px] font-bold text-rose-600 dark:text-rose-400">{{ error }}</p>
        </form>

        <!-- Category List -->
        <div class="space-y-1.5">
          <div
            v-for="cat in visibleCategories"
            :key="cat.id"
            class="flex items-center justify-between rounded-[2px] border border-[#d4e0ee] dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2"
          >
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-[2px] text-white"
                :style="{ backgroundColor: cat.color }"
              >
                <Icon :name="cat.icon" class="h-3.5 w-3.5" />
              </span>
              <span class="truncate text-xs font-extrabold text-[#14335c] dark:text-slate-100">{{ cat.label }}</span>
              <span
                v-if="cat.id === 'other'"
                class="rounded-[2px] border border-[#d4e0ee] dark:border-slate-700 bg-[#f4f8fc] dark:bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-[#6e84a0] dark:text-slate-400"
              >
                پیش‌فرض
              </span>
            </div>

            <button
              v-if="cat.id !== 'other'"
              type="button"
              :disabled="deletingId === cat.id"
              class="inline-flex items-center gap-1 rounded-[2px] border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-2 py-1 text-[11px] font-bold text-rose-700 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/40 disabled:opacity-50"
              @click="handleDelete(cat.id, cat.label)"
            >
              <Icon v-if="deletingId === cat.id" name="lucide:loader-2" class="h-3 w-3 animate-spin" />
              <Icon v-else name="lucide:trash-2" class="h-3 w-3" />
              <span>حذف</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
