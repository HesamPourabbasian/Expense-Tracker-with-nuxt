<script setup lang="ts">
definePageMeta({ layout: false })

const { login, loading } = useAuth()
const toast = useToast()

const form = reactive({
  username: '',
  password: ''
})

const error = ref('')

async function handleLogin() {
  error.value = ''
  if (!form.username || !form.password) {
    error.value = 'نام کاربری و رمز عبور را وارد کنید'
    return
  }

  try {
    await login(form.username, form.password)
    toast.success('ورود موفقیت‌آمیز بود')
    navigateTo('/')
  } catch (e: any) {
    error.value = e.data?.statusMessage || 'خطا در ورود'
  }
}
</script>

<template>
  <div class="relative flex min-h-[calc(100dvh-2.25rem)] items-center justify-center bg-[var(--canvas)] p-4 sm:p-6">
    <div class="absolute top-4 left-4 z-20">
      <ThemeToggle />
    </div>

    <div class="relative z-10 w-full max-w-md">
      <div class="mb-5 text-center">
        <div class="mb-3 inline-flex justify-center">
          <BrandLogo size="lg" />
        </div>
        <h1 class="text-2xl font-extrabold tracking-tight text-[#14335c] dark:text-white">سامانه مدیریت مالی خرج‌یار</h1>
        <p class="mt-1 text-xs font-medium text-[#516680] dark:text-slate-400">ورود به پنل حسابداری و کنترل دارایی شخصی</p>
      </div>

      <div class="classic-panel shadow-md">
        <div class="classic-panel-header">
          <span>احراز هویت کاربر</span>
          <Icon name="lucide:shield-check" class="h-4 w-4 text-amber-300" />
        </div>
        <form @submit.prevent="handleLogin" class="space-y-4 p-5 sm:p-6">
          <div v-if="error" class="bg-rose-50 dark:bg-rose-500/15 border border-rose-300 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-[3px] px-3.5 py-2.5">
            {{ error }}
          </div>

          <div>
            <label class="block text-xs font-bold text-[#14335c] dark:text-slate-300 mb-1.5">نام کاربری</label>
            <input
              v-model="form.username"
              type="text"
              autocomplete="username"
              autofocus
              class="form-control"
              placeholder="نام کاربری خود را وارد کنید"
            />
          </div>

          <div>
            <label class="block text-xs font-bold text-[#14335c] dark:text-slate-300 mb-1.5">رمز عبور</label>
            <input
              v-model="form.password"
              type="password"
              autocomplete="current-password"
              class="form-control"
              placeholder="رمز عبور خود را وارد کنید"
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="primary-button w-full h-10 text-sm font-bold mt-2"
          >
            <span v-if="loading" class="flex items-center gap-2">
              <Icon name="lucide:loader-2" class="h-4 w-4 animate-spin" />
              در حال ورود...
            </span>
            <span v-else>ورود به سامانه</span>
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
