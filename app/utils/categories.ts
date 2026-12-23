/** more 는 입력창에서 '더보기'를 눌러야 나오는 분류 */
export interface Category { label: string, icon: string, more?: boolean }

export const EXPENSE_CATEGORIES: Record<string, Category> = {
  food: { label: '식비', icon: 'food' },
  cafe: { label: '카페·간식', icon: 'cafe' },
  deli: { label: '배달', icon: 'moped' },
  bus: { label: '교통', icon: 'bus' },
  bag: { label: '쇼핑', icon: 'bag' },
  beauty: { label: '미용', icon: 'cut' },
  life: { label: '생활·건강', icon: 'life' },
  fun: { label: '문화', icon: 'ticket' },
  stay: { label: '숙박', icon: 'bed' },
  etc: { label: '기타', icon: 'etc' },
  tel: { label: '통신', icon: 'tel', more: true },
  sub: { label: '구독', icon: 'play', more: true },
  home: { label: '주거', icon: 'home', more: true },
  event: { label: '경조사', icon: 'gift', more: true },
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
