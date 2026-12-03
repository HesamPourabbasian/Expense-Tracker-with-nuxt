import {
  TRANSACTION_CATEGORIES,
  getCategoryMeta as getDefaultCategoryMeta,
  type TransactionCategoryDef
} from '#shared/utils/categories'

export interface UserCategoryItem extends TransactionCategoryDef {
  dbId?: number
  sortOrder?: number
}

export function useCategories() {
  const categories = useState<UserCategoryItem[]>('user_categories', () => [...TRANSACTION_CATEGORIES])
  const loaded = useState<boolean>('user_categories_loaded', () => false)
  const loading = useState<boolean>('user_categories_loading', () => false)

  async function fetchCategories(force = false) {
    if (loaded.value && !force) return categories.value
    loading.value = true
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      const data = await $fetch<UserCategoryItem[]>('/api/categories', { headers })
      if (Array.isArray(data)) {
        categories.value = data
        loaded.value = true
      }
      return categories.value
    } catch {
      return categories.value
    } finally {
      loading.value = false
    }
  }

  function getCategoriesForFlow(flow: 'income' | 'expense'): UserCategoryItem[] {
    return categories.value.filter(c => c.flow === flow || c.flow === 'both')
  }

  function getCategoryMeta(id?: string | null): UserCategoryItem | null {
    if (!id) return null
    return categories.value.find(c => c.id === id) || getDefaultCategoryMeta(id)
  }

  async function createCategory(payload: {
    label: string
    flow?: 'expense' | 'income'
    icon?: string
    color?: string
  }) {
    const created = await $fetch<UserCategoryItem>('/api/categories', {
      method: 'POST',
      body: payload
    })
    categories.value = [...categories.value, created]
    loaded.value = true
    return created
  }

  async function deleteCategory(idOrSlug: string) {
    await $fetch(`/api/categories/${encodeURIComponent(idOrSlug)}`, {
      method: 'DELETE'
    })
    categories.value = categories.value.filter(c => c.id !== idOrSlug)
  }

  return {
    categories,
    loaded,
    loading,
    fetchCategories,
    getCategoriesForFlow,
    getCategoryMeta,
    createCategory,
    deleteCategory
  }
}
