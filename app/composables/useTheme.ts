export type ThemeMode = 'system' | 'light' | 'dark'
export type AccentTheme = 'sapphire' | 'emerald' | 'violet' | 'cyan' | 'rose'

export interface AccentThemeOption {
  id: AccentTheme
  label: string
  swatch: string
  gradient: [string, string, string]
}

export const ACCENT_THEMES: AccentThemeOption[] = [
  { id: 'sapphire', label: 'آبی یاقوتی', swatch: '#2563eb', gradient: ['#60a5fa', '#2563eb', '#1e3a8a'] },
  { id: 'emerald', label: 'زمردی', swatch: '#059669', gradient: ['#34d399', '#059669', '#064e3b'] },
  { id: 'violet', label: 'بنفش', swatch: '#7c3aed', gradient: ['#a78bfa', '#7c3aed', '#4c1d95'] },
  { id: 'cyan', label: 'فیروزه‌ای', swatch: '#0891b2', gradient: ['#22d3ee', '#0891b2', '#164e63'] },
  { id: 'rose', label: 'یاقوتی سرخ', swatch: '#e11d48', gradient: ['#fb7185', '#e11d48', '#881337'] }
]

function buildFaviconSvg([c1, c2, c3]: [string, string, string]): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none"><defs><linearGradient id="g" x1="8" y1="4" x2="56" y2="60" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="16" fill="url(#g)"/><rect x="3" y="3" width="58" height="58" rx="15" stroke="#fff" stroke-opacity="0.22" stroke-width="1.5"/><path d="M17 22C17 18.6863 19.6863 16 23 16H41C43.7614 16 46 18.2386 46 21V23H17V22Z" fill="#fff" fill-opacity="0.38"/><rect x="12" y="21" width="38" height="27" rx="7" fill="#fff" fill-opacity="0.97"/><path d="M18.5 39L24.5 33L29 36.5L35.5 29" stroke="${c2}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M31.5 29H35.5V33" stroke="${c2}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><rect x="38" y="30" width="15" height="9" rx="4.5" fill="#0F172A"/><circle cx="43.5" cy="34.5" r="2.3" fill="#FBBF24"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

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
        const iconLink = document.querySelector('link[rel="icon"][type="image/svg+xml"]')
        if (iconLink) {
          iconLink.setAttribute('href', normalized === 'sapphire' ? '/favicon.svg' : buildFaviconSvg(option.gradient))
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
