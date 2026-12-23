// 새 기능은 pages/ 에 화면을 만들고 여기에 한 줄을 더하면 메뉴에 나온다.
export const NAV = [
  { to: '/', label: '홈', icon: 'home' },
  { to: '/ledger', label: '가계부', icon: 'book' },
  { to: '/income', label: '부수입', icon: 'coin' },
  { to: '/stock', label: '창고', icon: 'box' },
  { to: '/housing', label: '청약', icon: 'build' },
  { to: '/events', label: '이벤트', icon: 'gift' },
  { to: '/settings', label: '설정', icon: 'gear' },
]
export type NavItem = (typeof NAV)[number]
/** 휴대폰 아래에 바로 보이는 메뉴 수. 나머지는 맨 오른쪽 '전체'에 있다. */
export const TAB_COUNT = 5

/** 사용자가 정한 순서로 늘어놓는다. 순서를 정한 뒤에 새로 생긴 메뉴는 맨 뒤에 붙고, 없어진 메뉴는 빠진다. */
export function orderNav(saved: string[] | null | undefined): NavItem[] {
  const picked = [...new Set(saved ?? [])].flatMap(to => NAV.filter(n => n.to === to))
  return [...picked, ...NAV.filter(n => !picked.includes(n))]
}
