export interface Category { label: string, icon: string, tint: string, bar: string }

export const EXPENSE_CATEGORIES: Record<string, Category> = {
  food: { label: '식비', icon: 'food', tint: '#ffe0cf', bar: '#f47230' },
  cafe: { label: '카페·간식', icon: 'cafe', tint: '#ffeeb5', bar: '#f2a600' },
  bus: { label: '교통', icon: 'bus', tint: '#d3e6ff', bar: '#257de0' },
  sub: { label: '구독', icon: 'play', tint: '#e2dbff', bar: '#6a4ce2' },
  tel: { label: '통신', icon: 'tel', tint: '#c8f1e6', bar: '#00b894' },
  bag: { label: '쇼핑', icon: 'bag', tint: '#ffdbe8', bar: '#ee7fac' },
  life: { label: '생활·건강', icon: 'life', tint: '#d3efd6', bar: '#008a17' },
  etc: { label: '기타', icon: 'etc', tint: '#e6eaf1', bar: '#7b879c' },
}
export const INCOME_CATEGORIES: Record<string, Category> = {
  work: { label: '외주', icon: 'lap', tint: '#d3e6ff', bar: '#257de0' },
  sell: { label: '판매', icon: 'bag', tint: '#ffdbe8', bar: '#ee7fac' },
  post: { label: '콘텐츠', icon: 'pen', tint: '#ffeeb5', bar: '#f2a600' },
  part: { label: '단기 알바', icon: 'time', tint: '#c8f1e6', bar: '#00b894' },
  other: { label: '기타', icon: 'etc', tint: '#e6eaf1', bar: '#7b879c' },
}
const UNKNOWN: Category = EXPENSE_CATEGORIES.etc!
export const categoryOf = (key: string, kind: 'expense' | 'income' = 'expense'): Category =>
  (kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)[key] ?? UNKNOWN
