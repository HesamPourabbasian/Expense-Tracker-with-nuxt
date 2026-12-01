export interface AvatarPreset {
  id: string
  label: string
  gradientClass: string
  textClass: string
  imageSrc?: string
}

export const AVATAR_PRESETS: ReadonlyArray<AvatarPreset> = [
  {
    id: 'preset:navy',
    label: 'آبی پورتال',
    gradientClass: 'from-[#4f81be] to-[#2c5a97]',
    textClass: 'text-[#ffd56b]'
  },
  {
    id: 'preset:emerald',
    label: 'سبز زمردی',
    gradientClass: 'from-emerald-500 to-emerald-800',
    textClass: 'text-white'
  },
  {
    id: 'preset:amber',
    label: 'طلایی کلاسیک',
    gradientClass: 'from-amber-500 to-amber-700',
    textClass: 'text-white'
  },
  {
    id: 'preset:indigo',
    label: 'سرمه‌ای تیره',
    gradientClass: 'from-indigo-500 to-slate-900',
    textClass: 'text-sky-200'
  },
  {
    id: 'preset:rose',
    label: 'زرشکی',
    gradientClass: 'from-rose-500 to-rose-800',
    textClass: 'text-white'
  },
  {
    id: 'preset:bliss',
    label: 'ریک گرایمز',
    gradientClass: 'from-[#4f81be] to-[#2c5a97]',
    textClass: 'text-white',
    imageSrc: '/developer-avatar.jpg'
  }
]

const PRESET_MAP = new Map(AVATAR_PRESETS.map(p => [p.id, p]))

export function getAvatarPreset(avatar?: string | null): AvatarPreset | null {
  if (!avatar) return null
  return PRESET_MAP.get(avatar) || null
}

export function isPresetAvatarId(value: string): boolean {
  return PRESET_MAP.has(value)
}
