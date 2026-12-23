/** 창고에서 지금 보는 것. 주소에 두어서 휴대폰의 뒤로 가기로 돌아올 수 있다. */
export function useStockView() {
  const route = useRoute()
  const { kinds } = useStock()
  const tab = computed(() => {
    const t = route.query.t
    return t === 'wish' || kinds.value.includes(String(t)) ? String(t) : kinds.value[0] ?? ''
  })
  /** 분류가 있는 종류에서 고른 분류. 휴대폰에서는 이 값이 있으면 그 분류의 목록만 보인다. */
  const group = computed(() => {
    const g = String(route.query.g ?? '')
    return kindOf(tab.value).groups?.[g] ? g : null
  })
  const openTab = (t: string) => navigateTo({ path: '/stock', query: { t } }, { replace: true })
  return { tab, group, openTab }
}
