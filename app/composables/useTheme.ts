export type ThemeMode = 'system' | 'light' | 'dark'
export type AccentTheme = 'sapphire' | 'emerald' | 'violet' | 'cyan' | 'rose'

export interface AccentThemeOption {
  id: AccentTheme
  label: string
  swatch: string
}

export const ACCENT_THEMES: AccentThemeOption[] = [
  { id: 'sapphire', label: 'آبی یاقوتی', swatch: '#2563eb' },
  { id: 'emerald', label: 'زمردی', swatch: '#059669' },
  { id: 'violet', label: 'بنفش', swatch: '#7c3aed' },
  { id: 'cyan', label: 'فیروزه‌ای', swatch: '#0891b2' },
  { id: 'rose', label: 'یاقوتی سرخ', swatch: '#e11d48' }
]

const VALID_ACCENTS = new Set<string>(ACCENT_THEMES.map(item => item.id))

export function useTheme() {
  const theme = useState<ThemeMode>('app-theme-mode', () => 'system')
  const accent = useState<AccentTheme>('app-accent-theme', () => 'sapphire')
  const isDark = useState<boolean>('app-is-dark', () => false)

  function applyTheme(targetMode: ThemeMode) {
    theme.value = targetMode
    if (import.meta.client) {
      try {
        localStorage.setItem('expense_tracker_theme', targetMode)
      } catch (e) {}

      let activeDark = false
      if (targetMode === 'dark') {
        activeDark = true
      } else if (targetMode === 'light') {
        activeDark = false
      } else {
        activeDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      }

      isDark.value = activeDark
      if (activeDark) {
        document.documentElement.classList.add('dark')
        document.documentElement.style.colorScheme = 'dark'
      } else {
        document.documentElement.classList.remove('dark')
        document.documentElement.style.colorScheme = 'light'
      }
    }
  }

  function applyAccent(targetAccent: AccentTheme) {
    const normalized: AccentTheme = VALID_ACCENTS.has(targetAccent) ? targetAccent : 'sapphire'
    accent.value = normalized
    if (import.meta.client) {
      try {
        localStorage.setItem('expense_tracker_accent', normalized)
      } catch (e) {}

      document.documentElement.setAttribute('data-accent', normalized)
      const option = ACCENT_THEMES.find(item => item.id === normalized)
      if (option) {
        const meta = document.querySelector('meta[name="theme-color"]')
        if (meta) {
          meta.setAttribute('content', option.swatch)
        }
      }
    }
  }

  function initTheme() {
    if (import.meta.client) {
      let stored: ThemeMode = 'system'
      let storedAccent: AccentTheme = 'sapphire'
      try {
        const val = localStorage.getItem('expense_tracker_theme')
        if (val === 'dark' || val === 'light' || val === 'system') {
          stored = val
        }
        const accentVal = localStorage.getItem('expense_tracker_accent')
        if (accentVal && VALID_ACCENTS.has(accentVal)) {
          storedAccent = accentVal as AccentTheme
        }
      } catch (e) {}
      applyTheme(stored)
      applyAccent(storedAccent)

      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
      const listener = (e: MediaQueryListEvent) => {
        if (theme.value === 'system') {
          isDark.value = e.matches
          if (e.matches) {
            document.documentElement.classList.add('dark')
            document.documentElement.style.colorScheme = 'dark'
          } else {
            document.documentElement.classList.remove('dark')
            document.documentElement.style.colorScheme = 'light'
          }
        }
      }
      mediaQuery.addEventListener('change', listener)
    }
  }

  function toggleTheme() {
    if (isDark.value) {
      applyTheme('light')
    } else {
      applyTheme('dark')
    }
  }

  return {
    theme,
    accent,
    isDark,
    accentThemes: ACCENT_THEMES,
    setTheme: applyTheme,
    setAccent: applyAccent,
    toggleTheme,
    initTheme
  }
}
