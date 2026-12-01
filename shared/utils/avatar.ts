export interface AvatarPreset {
  id: string
  label: string
  imageSrc: string
  gradientClass?: string
  textClass?: string
}

export const AVATAR_PRESETS: ReadonlyArray<AvatarPreset> = [
  {
    id: 'preset:cat',
    label: 'گربه',
    imageSrc: '/avatars/cat.svg'
  },
  {
    id: 'preset:flower',
    label: 'گل',
    imageSrc: '/avatars/flower.svg'
  },
  {
    id: 'preset:guitar',
    label: 'گیتار',
    imageSrc: '/avatars/guitar.svg'
  },
  {
    id: 'preset:soccer',
    label: 'توپ فوتبال',
    imageSrc: '/avatars/soccer.svg'
  },
  {
    id: 'preset:plant',
    label: 'گیاه',
    imageSrc: '/avatars/plant.svg'
  },
  {
    id: 'preset:butterfly',
    label: 'پروانه',
    imageSrc: '/avatars/butterfly.svg'
  },
  {
    id: 'preset:coffee',
    label: 'قهوه',
    imageSrc: '/avatars/coffee.svg'
  },
  {
    id: 'preset:bliss',
    label: 'ریک گرایمز',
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
