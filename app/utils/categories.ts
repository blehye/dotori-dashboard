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
  home: { label: '주거', icon: 'home' },
  etc: { label: '기타', icon: 'etc' },
}
export const INCOME_CATEGORIES: Record<string, Category> = {
  work: { label: '외주', icon: 'lap' },
  sell: { label: '판매', icon: 'bag' },
  post: { label: '콘텐츠', icon: 'pen' },
  part: { label: '단기 알바', icon: 'time' },
  other: { label: '기타', icon: 'etc' },
}
export const SAVING_CATEGORIES: Record<string, Category> = {
  deposit: { label: '적금', icon: 'bank' },
  isa: { label: 'ISA', icon: 'book' },
  pension: { label: '연금저축', icon: 'time' },
  other: { label: '기타', icon: 'etc' },
}
export type CategoryKind = 'expense' | 'income' | 'saving'
export const CATEGORIES: Record<CategoryKind, Record<string, Category>> = { expense: EXPENSE_CATEGORIES, income: INCOME_CATEGORIES, saving: SAVING_CATEGORIES }
const UNKNOWN: Category = EXPENSE_CATEGORIES.etc!
export const categoryOf = (key: string, kind: CategoryKind = 'expense'): Category =>
  CATEGORIES[kind][key] ?? UNKNOWN
