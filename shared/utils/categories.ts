export interface TransactionCategoryDef {
  id: string
  label: string
  flow: 'expense' | 'income' | 'both'
  icon: string
  color: string
}

export const TRANSACTION_CATEGORIES: ReadonlyArray<TransactionCategoryDef> = [
  // Expense categories
  { id: 'food', label: 'خوراک و رستوران', flow: 'expense', icon: 'lucide:utensils', color: '#ea580c' },
  { id: 'housing', label: 'مسکن و اجاره', flow: 'expense', icon: 'lucide:home', color: '#2563eb' },
  { id: 'transport', label: 'حمل‌ونقل و خودرو', flow: 'expense', icon: 'lucide:car', color: '#0284c7' },
  { id: 'bills', label: 'قبوض و اینترنت', flow: 'expense', icon: 'lucide:receipt', color: '#7c3aed' },
  { id: 'shopping', label: 'خرید و پوشاک', flow: 'expense', icon: 'lucide:shopping-bag', color: '#db2777' },
  { id: 'health', label: 'سلامت و درمان', flow: 'expense', icon: 'lucide:heart-pulse', color: '#e11d48' },
  { id: 'entertainment', label: 'تفریح و سفر', flow: 'expense', icon: 'lucide:party-popper', color: '#d97706' },
  { id: 'education', label: 'آموزش و کتاب', flow: 'expense', icon: 'lucide:graduation-cap', color: '#4f46e5' },
  { id: 'installment', label: 'قسط و تعهدات', flow: 'expense', icon: 'lucide:credit-card', color: '#b91c1c' },

  // Income categories
  { id: 'salary', label: 'حقوق و دستمزد', flow: 'income', icon: 'lucide:briefcase', color: '#059669' },
  { id: 'business', label: 'پروژه و کسب‌وکار', flow: 'income', icon: 'lucide:building-2', color: '#0d9488' },
  { id: 'investment', label: 'سود و سرمایه‌گذاری', flow: 'income', icon: 'lucide:trending-up', color: '#16a34a' },
  { id: 'gift', label: 'هدیه و پاداش', flow: 'income', icon: 'lucide:gift', color: '#ca8a04' },

  // Shared fallback
  { id: 'other', label: 'سایر موارد', flow: 'both', icon: 'lucide:tag', color: '#64748b' }
]

const CATEGORY_MAP = new Map(TRANSACTION_CATEGORIES.map(c => [c.id, c]))

export function getCategoryMeta(id?: string | null): TransactionCategoryDef | null {
  if (!id) return null
  return CATEGORY_MAP.get(id) || null
}

export function getCategoriesForFlow(flow: 'income' | 'expense'): TransactionCategoryDef[] {
  return TRANSACTION_CATEGORIES.filter(c => c.flow === flow || c.flow === 'both')
}

export function isValidCategoryId(id: string): boolean {
  return CATEGORY_MAP.has(id)
}

export const CATEGORY_ICON_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: 'lucide:tag', label: 'برچسب' },
  { id: 'lucide:shopping-cart', label: 'خرید' },
  { id: 'lucide:receipt', label: 'قبض' },
  { id: 'lucide:credit-card', label: 'کارت' },
  { id: 'lucide:wallet', label: 'کیف پول' },
  { id: 'lucide:coins', label: 'سکه' },
  { id: 'lucide:building-2', label: 'ساختمان' },
  { id: 'lucide:briefcase', label: 'کار' },
  { id: 'lucide:gift', label: 'هدیه' },
  { id: 'lucide:party-popper', label: 'تفریح' },
  { id: 'lucide:flame', label: 'انرژی' },
  { id: 'lucide:sparkles', label: 'ویژه' }
]

export const CATEGORY_COLOR_OPTIONS: ReadonlyArray<string> = [
  '#2d5c9a',
  '#ea580c',
  '#0284c7',
  '#7c3aed',
  '#db2777',
  '#e11d48',
  '#d97706',
  '#059669',
  '#0d9488',
  '#4f46e5',
  '#b91c1c',
  '#64748b'
]
