<script setup lang="ts">
import type { BankAccount } from '~/types'

const toast = useToast()
const { confirm } = useConfirm()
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
  const confirmed = await confirm({
    title: 'حذف حساب بانکی',
    message: 'آیا از حذف این حساب بانکی و تمام تراکنش‌های مرتبط با آن مطمئن هستید؟',
    confirmLabel: 'بله، حذف شود',
    tone: 'danger'
  })
  if (!confirmed) return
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
    <div class="surface flex flex-col items-stretch gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between">
      <div class="min-w-0">
        <h1 class="page-heading">حساب‌های بانکی</h1>
        <p class="page-kicker">موجودی، گردش مالی و انتقال بین حساب‌ها را مدیریت کنید.</p>
      </div>
      <div class="flex flex-wrap items-center gap-2 w-full sm:w-auto">
        <button @click="showTransferModal = true" class="secondary-button w-full sm:w-auto">
          <Icon name="lucide:arrow-left-right" class="w-4 h-4 text-[#2c5d9b] dark:text-primary-400" />
          مدیریت نقدینگی
        </button>
        <button @click="showCreateModal = true" class="primary-button w-full sm:w-auto">
          <Icon name="lucide:plus" class="w-4 h-4" />
          حساب جدید
        </button>
      </div>
    </div>

    <!-- Classic Summary Strip -->
    <section v-if="accounts?.length" class="classic-panel">
      <div class="classic-panel-header">
        <span>خلاصه حساب‌های بانکی</span>
        <span class="text-[11px] text-[#d7e6f9]">{{ accounts.length }} حساب فعال</span>
      </div>
      <div class="grid grid-cols-1 divide-y divide-[#d4e0ee] dark:divide-slate-800 sm:grid-cols-2 sm:divide-y-0 sm:divide-x sm:divide-x-reverse">
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">مجموع موجودی تمام حساب‌ها:</span>
          <span class="money text-lg font-black" :class="totalBalance >= 0 ? 'text-[#14335c] dark:text-white' : 'text-rose-600 dark:text-rose-400'">
            {{ formatCurrency(totalBalance) }}
          </span>
        </div>
        <div class="p-4 flex items-center justify-between gap-3">
          <span class="text-xs font-bold text-[#516680] dark:text-slate-400">تعداد کل تراکنش‌های ثبت‌شده:</span>
          <span class="text-sm font-extrabold text-[#2c5d9b] dark:text-primary-400">{{ totalTransactionsCount }} تراکنش</span>
        </div>
      </div>
    </section>

    <div v-if="status === 'pending'" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <div v-for="item in 3" :key="item" class="h-40 animate-pulse rounded-[4px] bg-slate-200/80 dark:bg-slate-800/80" />
    </div>

    <div v-else-if="accounts?.length" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="account in accounts"
        :key="account.id"
        class="classic-panel group"
      >
        <div class="classic-panel-header">
          <div class="flex min-w-0 items-center gap-2">
            <span class="truncate">{{ account.name }}</span>
            <span class="rounded-[2px] bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#e2eefb]">{{ account._count?.transactions || 0 }} تراکنش</span>
          </div>
          <div class="flex items-center gap-1">
            <button
              @click="editAccount(account)"
              class="inline-flex h-6 w-6 items-center justify-center rounded-[2px] text-[#dce8f7] hover:bg-white/20 hover:text-white"
              title="ویرایش"
            >
              <Icon name="lucide:pencil" class="w-3.5 h-3.5" />
            </button>
            <button
              @click="deleteAccount(account.id)"
              class="inline-flex h-6 w-6 items-center justify-center rounded-[2px] text-[#dce8f7] hover:bg-rose-600 hover:text-white"
              title="حذف"
            >
              <Icon name="lucide:trash-2" class="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <NuxtLink :to="`/accounts/${account.id}`" class="block p-4 hover:bg-[#f6f9fd] dark:hover:bg-slate-800/40 transition-colors">
          <div class="flex items-center justify-between gap-3">
            <div class="flex h-11 w-11 shrink-0 items-center justify-center rounded-[3px] bg-white dark:bg-slate-800 border border-[#b6c7dc] dark:border-slate-700 p-1.5">
              <Icon :name="account.icon" class="w-7 h-7 object-contain" />
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-[#516680] dark:text-slate-400">موجودی فعلی</span>
                <span v-if="accountShare(account.balance || 0) > 0" class="text-[11px] font-bold text-[#2c5d9b] dark:text-primary-400">
                  {{ accountShare(account.balance || 0) }}٪
                </span>
              </div>
              <p class="money mt-0.5 max-w-full break-words text-lg font-extrabold" :class="(account.balance || 0) >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-600 dark:text-rose-400'">{{ formatCurrency(account.balance || 0) }}</p>
              <div v-if="totalPositiveBalance > 0" class="mt-2 h-1.5 w-full overflow-hidden rounded-[2px] bg-[#e6eef8] dark:bg-slate-800">
                <div class="h-full bg-[#3c70b4]" :style="{ width: `${accountShare(account.balance || 0)}%` }" />
              </div>
            </div>
            <Icon name="lucide:chevron-left" class="h-4 w-4 shrink-0 text-[#516680] group-hover:text-[#2c5d9b]" />
          </div>
        </NuxtLink>
      </article>
    </div>

    <div v-else class="empty-state">
      <div class="flex h-12 w-12 items-center justify-center rounded-[4px] border border-[#b6c7dc] bg-[#eef4fb] dark:bg-slate-800 text-[#2c5d9b] mb-3">
        <Icon name="lucide:landmark" class="w-6 h-6" />
      </div>
      <h3 class="font-bold text-[#14335c] dark:text-slate-200">هنوز حسابی ایجاد نشده</h3>
      <p class="mt-1 text-xs text-[#516680] dark:text-slate-400">برای مدیریت درآمد و هزینه‌های خود، اولین حساب بانکی‌ات را بساز.</p>
      <button @click="showCreateModal = true" class="primary-button mt-4">
        <Icon name="lucide:plus" class="w-4 h-4" />
        ساخت اولین حساب
      </button>
    </div>

    <AccountCreateModal v-if="showCreateModal" @close="showCreateModal = false" @created="handleCreated" />
    <AccountEditModal v-if="showEditModal && selectedAccount" :account="selectedAccount" @close="showEditModal = false" @updated="handleUpdated" />
    <TransferModal v-if="showTransferModal" @close="showTransferModal = false" @created="handleTransferCreated" />
  </div>
</template>
