<script setup lang="ts">
import type { BankAccount } from '~/types'

const toast = useToast()
const showCreateModal = ref(false)
const showEditModal = ref(false)
const showTransferModal = ref(false)
const selectedAccount = ref<BankAccount | null>(null)
const { formatCurrency } = useFormat()

const { data: accounts, status, refresh } = await useFetch<BankAccount[]>('/api/accounts')

const totalBalance = computed(() =>
  (accounts.value || []).reduce((sum, acc) => sum + (acc.balance || 0), 0)
)

const totalPositiveBalance = computed(() =>
  (accounts.value || []).reduce((sum, acc) => sum + Math.max(0, acc.balance || 0), 0)
)

const totalTransactionsCount = computed(() =>
  (accounts.value || []).reduce((sum, acc) => sum + (acc._count?.transactions || 0), 0)
)

function accountShare(balance: number): number {
  if (balance <= 0 || totalPositiveBalance.value <= 0) return 0
  return Math.round((balance / totalPositiveBalance.value) * 100)
}

function editAccount(account: BankAccount) {
  selectedAccount.value = account
  showEditModal.value = true
}

async function deleteAccount(id: number) {
  if (!confirm('آیا مطمئن هستید؟')) return
  try {
    await $fetch(`/api/accounts/${id}`, { method: 'DELETE' })
    toast.success('حساب با موفقیت حذف شد')
    refresh()
  } catch (e: any) {
    toast.error(e.data?.statusMessage || 'خطا در حذف حساب')
  }
}

async function handleCreated() {
  showCreateModal.value = false
  await refresh()
  toast.success('حساب جدید ایجاد شد')
}

async function handleTransferCreated() {
  showTransferModal.value = false
  await refresh()
  toast.success('انتقال وجه با موفقیت انجام شد')
}

async function handleUpdated() {
  showEditModal.value = false
  selectedAccount.value = null
  await refresh()
  toast.success('حساب با موفقیت ویرایش شد')
}
</script>

<template>
  <div class="page-shell">
    <div class="flex flex-col items-stretch gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div class="min-w-0">
        <p class="mb-1 text-xs font-bold uppercase tracking-wider text-primary-700 dark:text-primary-400">مدیریت موجودی</p>
        <h1 class="page-heading">حساب‌های بانکی</h1>
        <p class="page-kicker">موجودی، گردش مالی و انتقال بین حساب‌ها را مدیریت کن.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
        <button
          @click="showTransferModal = true"
          class="primary-button bg-none bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/20 text-white w-full sm:w-auto"
        >
          <Icon name="lucide:arrow-left-right" class="w-4 h-4" />
          مدیریت نقدینگی
        </button>
        <button
          @click="showCreateModal = true"
          class="primary-button w-full sm:w-auto"
        >
          <Icon name="lucide:plus" class="w-4 h-4" />
          حساب جدید
        </button>
      </div>
    </div>

    <!-- Accounts Summary Banner -->
    <section v-if="accounts?.length" class="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <div class="surface p-5 sm:col-span-2 flex items-center justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">مجموع موجودی تمام حساب‌ها</p>
          <p class="money mt-1.5 text-xl sm:text-2xl font-black" :class="totalBalance >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">
            {{ formatCurrency(totalBalance) }}
          </p>
        </div>
        <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 ring-1 ring-primary-500/20">
          <Icon name="lucide:landmark" class="h-6 w-6" />
        </div>
      </div>

      <div class="surface p-5 flex items-center justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-slate-500 dark:text-slate-400">تعداد حساب و تراکنش</p>
          <p class="mt-1.5 text-lg font-extrabold text-slate-900 dark:text-white">
            {{ accounts.length }} حساب · <span class="text-primary-600 dark:text-primary-400">{{ totalTransactionsCount }}</span> تراکنش
          </p>
        </div>
        <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <Icon name="lucide:layers-3" class="h-5 w-5" />
        </div>
      </div>
    </section>

    <div v-if="status === 'pending'" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="item in 3" :key="item" class="h-44 animate-pulse rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
    </div>

    <div v-else-if="accounts?.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="account in accounts"
        :key="account.id"
        class="surface-interactive group relative p-6"
      >
        <div class="flex items-center justify-between mb-5">
          <div class="flex min-w-0 flex-1 items-center gap-3.5">
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 shadow-sm p-2 group-hover:scale-105 group-hover:border-primary-500/50 group-hover:shadow-md transition-all duration-200">
              <Icon :name="account.icon" class="w-7 h-7 object-contain" />
            </div>
            <div class="min-w-0">
              <h3 class="truncate font-bold text-slate-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-400 transition">{{ account.name }}</h3>
              <p class="text-xs text-slate-400 font-medium">{{ account._count?.transactions || 0 }} تراکنش ثبت‌شده</p>
            </div>
          </div>
          <div class="flex items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button
              @click="editAccount(account)"
              class="icon-button h-9 w-9 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              title="ویرایش"
            >
              <Icon name="lucide:pencil" class="w-4 h-4" />
            </button>
            <button
              @click="deleteAccount(account.id)"
              class="icon-button h-9 w-9 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
              title="حذف"
            >
              <Icon name="lucide:trash-2" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <NuxtLink :to="`/accounts/${account.id}`" class="mt-5 block border-t border-slate-100 dark:border-slate-800/80 pt-4">
          <div class="flex items-end justify-between gap-2">
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <p class="text-xs font-medium text-slate-400">موجودی فعلی</p>
                <span v-if="accountShare(account.balance || 0) > 0" class="text-[11px] font-bold text-primary-600 dark:text-primary-400">
                  {{ accountShare(account.balance || 0) }}٪
                </span>
              </div>
              <p class="money mt-1 max-w-full break-words text-xl font-extrabold" :class="(account.balance || 0) >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">{{ formatCurrency(account.balance || 0) }}</p>
              <div v-if="totalPositiveBalance > 0" class="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div class="h-full rounded-full bg-primary-500 transition-all duration-300" :style="{ width: `${accountShare(account.balance || 0)}%` }" />
              </div>
            </div>
            <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100/80 dark:bg-slate-800 text-slate-400 group-hover:bg-primary-600 group-hover:text-white transition">
              <Icon name="lucide:arrow-up-left" class="h-4 w-4" />
            </div>
          </div>
        </NuxtLink>
      </article>
    </div>

    <div v-else class="empty-state">
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 mb-3">
        <Icon name="lucide:landmark" class="w-7 h-7" />
      </div>
      <h3 class="font-bold text-slate-800 dark:text-slate-200">هنوز حسابی ایجاد نشده</h3>
      <p class="mt-1 text-xs text-slate-400">برای مدیریت درآمد و هزینه‌های خود، اولین حساب بانکی‌ات را بساز.</p>
      <button @click="showCreateModal = true" class="primary-button mt-5">
        <Icon name="lucide:plus" class="w-4 h-4" />
        ساخت اولین حساب
      </button>
    </div>

    <AccountCreateModal v-if="showCreateModal" @close="showCreateModal = false" @created="handleCreated" />
    <AccountEditModal v-if="showEditModal && selectedAccount" :account="selectedAccount" @close="showEditModal = false" @updated="handleUpdated" />
    <TransferModal v-if="showTransferModal" @close="showTransferModal = false" @created="handleTransferCreated" />
  </div>
</template>
