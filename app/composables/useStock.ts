import type { StockItem, Wish } from '~/utils/types'

const SETUP = '데이터베이스 설정(SQL)을 한 번 더 실행하면 저장할 수 있어요'
// 앱을 열 때 메뉴가 기본 순서로 잠깐 보였다 바뀌지 않도록, 마지막 순서를 이 기기에도 적어 둔다.
const NAV_CACHE = 'dotori-nav'
function cachedNav(): string[] | null {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(NAV_CACHE) ?? 'null')
    return Array.isArray(x) ? x.filter(v => typeof v === 'string') : null
  }
  catch { return null }
}

/** 새로 적는 물건. 모양과 색은 직접 고른 것만 넣는다. */
export interface NewItem { name: string, shape?: string | null, color?: string | null }

/** 창고와 메뉴 순서 */
function createStock() {
  const store = useStore()
  const { repo } = useBackend()
  const items = ref<StockItem[]>([])
  const wishes = ref<Wish[]>([])
  /** 사진 id 로 찾는 내 사진. 창고를 열 때 없는 것만 읽는다. */
  const photos = ref<Record<string, string>>({})
  const navOrder = ref<string[] | null>(cachedNav())
  const savedKinds = ref<string[] | null>(null)
  const ready = ref(false)
  /** schema.sql 을 다시 실행해야 창고와 메뉴 순서를 저장할 수 있다. */
  const needsSetup = ref(false)
  const loadError = ref('')

  const nav = computed(() => orderNav(navOrder.value))
  const kinds = computed(() => knownKinds(savedKinds.value ?? []))
  const pending = computed(() => wishes.value.filter(w => w.bought === null && kinds.value.includes(w.kind)))
  const saved = computed(() => savedMoney(wishes.value))

  function setNav(order: string[] | null) {
    navOrder.value = order
    if (order) localStorage.setItem(NAV_CACHE, JSON.stringify(order))
    else localStorage.removeItem(NAV_CACHE)
  }
  let writes: Promise<unknown> = Promise.resolve(), writing = 0
  async function load() {
    try {
      const s = await repo.stock()
      if (writing) return // 저장하는 중에 읽은 값은 옛날 값일 수 있다.
      needsSetup.value = !s
      items.value = s?.items ?? []
      wishes.value = s?.wishes ?? []
      savedKinds.value = s?.prefs.kinds ?? null
      setNav(s?.prefs.nav ?? null)
      loadError.value = ''
      ready.value = true
    }
    catch (e) { loadError.value = errorText(e) }
  }
  /** 누른 순서대로 하나씩 저장한다. +를 빠르게 눌러도 마지막 값이 남는다. */
  function write(job: () => Promise<void>): Promise<void> {
    if (needsSetup.value) return Promise.reject(new FormError(SETUP))
    writing++
    const done = writes.then(job).finally(() => { writing-- })
    writes = done.catch(() => {})
    return done
  }

  const replace = <T extends { id: string }>(list: T[], x: T) => list.some(y => y.id === x.id) ? list.map(y => y.id === x.id ? x : y) : [...list, x]
  async function loadPhotos() {
    const ids = items.value.flatMap(x => x.photo && !photos.value[x.photo] ? [x.photo] : [])
    if (!ids.length) return
    // 사진을 못 읽어도 그림으로 보이므로 따로 알리지 않는다.
    try { photos.value = { ...photos.value, ...Object.fromEntries((await repo.photos(ids)).map(p => [p.id, p.data])) } }
    catch { /* 다음에 창고를 열 때 다시 읽는다. */ }
  }
  /** photo 를 넘기면 사진도 바꾼다. null 이면 사진을 빼고 그림으로 돌아간다. */
  async function saveItem(x: StockItem, photo?: string | null) {
    const next = photo === undefined ? x : { ...x, photo: photo && crypto.randomUUID() }
    await write(async () => {
      if (photo && next.photo) await repo.savePhoto(x.id, { id: next.photo, item_id: x.id, data: photo })
      await repo.saveItems([next])
      if (photo === null && x.photo) await repo.savePhoto(x.id, null)
    })
    if (photo && next.photo) photos.value = { ...photos.value, [next.photo]: photo }
    items.value = replace(items.value, next)
  }
  async function addItems(kind: string, category: string | null, list: NewItem[], keep_one = false) {
    const now = Date.now()
    let next = items.value
    const changed = new Map<string, StockItem>()
    list.forEach(({ name, shape = null, color = null }, i) => {
      // 개수로 세는 종류는 같은 이름을 한 줄로 모은다.
      const same = kindOf(kind).groups ? undefined : next.find(x => x.kind === kind && x.name === name)
      const x: StockItem = same ? { ...same, qty: same.qty + 1 }
        : { id: crypto.randomUUID(), kind, category, name, qty: 1, expires: null, fresh: false, keep_one, created_at: new Date(now + i).toISOString(), shape, color, photo: null }
      next = replace(next, x)
      changed.set(x.id, x)
    })
    await write(() => repo.saveItems([...changed.values()]))
    items.value = next
    store.say(`${groupLabel(kind, category)} ${list.length}개를 저장했어요`)
  }
  /** 화면을 먼저 바꾸고 저장한다. 실패하면 저장된 값으로 되돌린다. */
  async function setQty(x: StockItem, qty: number) {
    if (qty < 0 || qty > 9999) return
    const next = { ...x, qty }
    items.value = replace(items.value, next)
    try { await write(() => repo.saveItems([next])) }
    catch (e) { store.say(e instanceof FormError ? e.message : errorText(e)); await load() }
  }
  async function removeItem(x: StockItem) {
    if (x.photo) await loadPhotos()
    const photo = x.photo ? photos.value[x.photo] : undefined
    await write(() => repo.removeItem(x.id))
    items.value = items.value.filter(y => y.id !== x.id)
    store.say(`${x.name} 창고에서 뺐어요`, async () => {
      // 물건이 있어야 사진을 붙일 수 있어서 물건부터 되살린다.
      await saveItem({ ...x, photo: null })
      if (photo) await saveItem({ ...x, photo: null }, photo)
      items.value = [...items.value].sort((a, b) => a.created_at.localeCompare(b.created_at))
    })
  }

  async function setWish(x: Wish) {
    await write(() => repo.saveWish(x))
    wishes.value = replace(wishes.value, x)
  }
  async function addWish(x: Pick<Wish, 'kind' | 'category' | 'name' | 'price'>) {
    await setWish({ ...x, id: crypto.randomUUID(), bought: null, created_at: new Date().toISOString() })
    store.say(`${x.name} 고민 목록에 넣었어요`)
  }
  async function skip(w: Wish) {
    await setWish({ ...w, bought: false })
    store.say(`안 사고 ${won(w.price)} 모았어요`, () => setWish(w))
  }
  async function buy(w: Wish) {
    await setWish({ ...w, bought: true })
    // 고민해서 산 것은 대개 하나만 있으면 되는 물건이다. 아니면 물건을 눌러 바꿀 수 있다.
    try { await addItems(w.kind, w.category, [{ name: w.name }], true) }
    catch (e) { await setWish(w); throw e }
    store.say(`${w.name} 창고에 넣었어요`)
  }
  async function removeWish(w: Wish) {
    await write(() => repo.removeWish(w.id))
    wishes.value = wishes.value.filter(x => x.id !== w.id)
    store.say(`${w.name} 고민 목록에서 지웠어요`, () => setWish(w))
  }

  /** 모두 끄면 빈 목록을 저장하고, 창고는 종류를 고르는 첫 화면으로 돌아간다. */
  async function saveKinds(list: string[]) {
    const next = knownKinds(list)
    await write(() => repo.savePrefs({ kinds: next }))
    savedKinds.value = next
  }
  async function saveNav(order: string[]) {
    await write(() => repo.savePrefs({ nav: order }))
    setNav(order)
    store.say('메뉴 순서를 바꿨어요')
  }
  function reset() {
    items.value = []
    wishes.value = []
    photos.value = {}
    savedKinds.value = null
    ready.value = needsSetup.value = false
    setNav(null)
  }
  return { items, photos, loadPhotos, wishes, pending, saved, nav, kinds, savedKinds, ready, needsSetup, loadError, load, addItems, saveItem, setQty, removeItem, addWish, skip, buy, removeWish, saveKinds, saveNav, reset }
}

let stock: ReturnType<typeof createStock> | null = null
export const useStock = () => (stock ??= createStock())
