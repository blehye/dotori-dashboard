export interface Category { label: string, icon: string }

export const EXPENSE_CATEGORIES: Record<string, Category> = {
  food: { label: '식비', icon: 'food' },
  cafe: { label: '카페·간식', icon: 'cafe' },
  bus: { label: '교통', icon: 'bus' },
  sub: { label: '구독', icon: 'play' },
  tel: { label: '통신', icon: 'tel' },
  bag: { label: '쇼핑', icon: 'bag' },
  life: { label: '생활·건강', icon: 'life' },
  event: { label: '경조사', icon: 'gift' },
  etc: { label: '기타', icon: 'etc' },
}
export const INCOME_CATEGORIES: Record<string, Category> = {
  work: { label: '외주', icon: 'lap' },
  sell: { label: '판매', icon: 'bag' },
  post: { label: '콘텐츠', icon: 'pen' },
  part: { label: '단기 알바', icon: 'time' },
  other: { label: '기타', icon: 'etc' },
}
const UNKNOWN: Category = EXPENSE_CATEGORIES.etc!
export const categoryOf = (key: string, kind: 'expense' | 'income' = 'expense'): Category =>
  (kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)[key] ?? UNKNOWN
