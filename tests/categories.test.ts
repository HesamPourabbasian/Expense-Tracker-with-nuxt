import { describe, expect, it } from 'vitest'
import { getCategoriesForFlow, getCategoryMeta, isValidCategoryId } from '../shared/utils/categories'

describe('shared/utils/categories', () => {
  it('returns appropriate categories for expense and income flows', () => {
    const expenseIds = getCategoriesForFlow('expense').map(c => c.id)
    const incomeIds = getCategoriesForFlow('income').map(c => c.id)

    expect(expenseIds).toContain('food')
    expect(expenseIds).toContain('other')
    expect(expenseIds).not.toContain('salary')

    expect(incomeIds).toContain('salary')
    expect(incomeIds).toContain('other')
    expect(incomeIds).not.toContain('food')
  })

  it('validates and resolves category metadata', () => {
    expect(isValidCategoryId('housing')).toBe(true)
    expect(isValidCategoryId('unknown_cat')).toBe(false)
    expect(getCategoryMeta('food')?.label).toBe('خوراک و رستوران')
    expect(getCategoryMeta(null)).toBeNull()
  })
})
