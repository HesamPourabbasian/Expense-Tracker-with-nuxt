import type { User } from '~/types'

export function useAuth() {
  const user = useState<User | null>('auth_user', () => null)
  const loading = ref(false)

  async function login(username: string, password: string) {
    loading.value = true
    try {
      const data = await $fetch<User>('/api/auth/login', {
        method: 'POST',
        body: { username, password }
      })
      user.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  async function register(username: string, password: string) {
    loading.value = true
    try {
      const data = await $fetch<User>('/api/auth/register', {
        method: 'POST',
        body: { username, password }
      })
      user.value = data
      return data
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    useState<boolean>('user_categories_loaded').value = false
    navigateTo('/login')
  }

  async function fetchUser() {
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const data = await $fetch<User>('/api/auth/me', { headers })
      user.value = data
      return data
    } catch {
      user.value = null
      return null
    }
  }

  return { user, loading, login, register, logout, fetchUser }
}
