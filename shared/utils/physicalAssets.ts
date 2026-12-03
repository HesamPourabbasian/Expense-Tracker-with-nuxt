export interface PhysicalAssetDef {
  assetKey: string
  tgjuKey: string
  name: string
  symbol: string
  assetGroup: 'currency' | 'coin' | 'gold'
  unitLabel: string
  icon: string
}

export const PHYSICAL_ASSET_DEFS: ReadonlyArray<PhysicalAssetDef> = [
  { assetKey: 'geram18', tgjuKey: 'geram18', name: 'طلای ۱۸ عیار', symbol: 'گرمی ۱۸', assetGroup: 'gold', unitLabel: 'گرم', icon: 'lucide:gem' },
  { assetKey: 'geram24', tgjuKey: 'geram24', name: 'طلای ۲۴ عیار', symbol: 'گرمی ۲۴', assetGroup: 'gold', unitLabel: 'گرم', icon: 'lucide:gem' },
  { assetKey: 'mesghal', tgjuKey: 'mesghal', name: 'مثقال طلا', symbol: 'مظنه', assetGroup: 'gold', unitLabel: 'مثقال', icon: 'lucide:gem' },
  { assetKey: 'sekee', tgjuKey: 'sekee', name: 'سکه امامی', symbol: 'تمام سکه', assetGroup: 'coin', unitLabel: 'قطعه', icon: 'tabler:coins' },
  { assetKey: 'sekeb', tgjuKey: 'sekeb', name: 'سکه بهار آزادی', symbol: 'طرح قدیم', assetGroup: 'coin', unitLabel: 'قطعه', icon: 'tabler:coins' },
  { assetKey: 'nim', tgjuKey: 'nim', name: 'نیم‌سکه بهار آزادی', symbol: 'نیم‌سکه', assetGroup: 'coin', unitLabel: 'قطعه', icon: 'tabler:coins' },
  { assetKey: 'rob', tgjuKey: 'rob', name: 'ربع‌سکه بهار آزادی', symbol: 'ربع‌سکه', assetGroup: 'coin', unitLabel: 'قطعه', icon: 'tabler:coins' },
  { assetKey: 'gerami', tgjuKey: 'gerami', name: 'سکه یک گرمی', symbol: 'گرمی', assetGroup: 'coin', unitLabel: 'قطعه', icon: 'tabler:coins' },
  { assetKey: 'usd', tgjuKey: 'price_dollar_rl', name: 'دلار آمریکا', symbol: 'USD', assetGroup: 'currency', unitLabel: 'دلار', icon: 'flag:usd' },
  { assetKey: 'eur', tgjuKey: 'price_eur', name: 'یورو', symbol: 'EUR', assetGroup: 'currency', unitLabel: 'یورو', icon: 'flag:eur' },
  { assetKey: 'gbp', tgjuKey: 'price_gbp', name: 'پوند انگلیس', symbol: 'GBP', assetGroup: 'currency', unitLabel: 'پوند', icon: 'flag:gbp' },
  { assetKey: 'aed', tgjuKey: 'price_aed', name: 'درهم امارات', symbol: 'AED', assetGroup: 'currency', unitLabel: 'درهم', icon: 'flag:aed' },
  { assetKey: 'try', tgjuKey: 'price_try', name: 'لیر ترکیه', symbol: 'TRY', assetGroup: 'currency', unitLabel: 'لیر', icon: 'flag:try' }
]

const ASSET_MAP = new Map(PHYSICAL_ASSET_DEFS.map(a => [a.assetKey, a]))

export function getPhysicalAssetDef(assetKey: string): PhysicalAssetDef | null {
  return ASSET_MAP.get(assetKey) || null
}
