import type { Notice, NoticeFeed } from '#shared/notices'

const FRESH = 30 * 60e3

function createHousing() {
  const store = useStore()
  const { repo, demo } = useBackend()
  const feed = ref<NoticeFeed | null>(null)
  const saved = ref<Notice[]>([])
  const workplace = ref<string | null>(null)
  /** schema.sql 을 다시 실행해야 관심 공고와 직장 위치를 저장할 수 있다. */
  const needsSetup = ref(false)
  const loading = ref(false)
  const error = ref('')
  let loadedAt = 0

  async function loadPrefs() {
    const p = await repo.housing()
    needsSetup.value = !p
    saved.value = p?.saved ?? []
    workplace.value = p?.workplace ?? null
  }
  async function loadFeed() {
    if (feed.value && Date.now() - loadedAt < FRESH) return
    feed.value = demo ? demoFeed(store.today.value) : await $fetch<NoticeFeed>('/api/notices')
    loadedAt = Date.now()
  }
  /** 공고와 내 설정은 서로 기다리지 않는다. 한쪽이 실패해도 다른 쪽은 보여준다. */
  async function load() {
    if (loading.value) return
    loading.value = true
    error.value = ''
    await Promise.all([
      loadFeed().catch(() => { error.value = '공고를 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요' }),
      loadPrefs().catch(e => store.say(errorText(e))),
    ])
    loading.value = false
  }

  /** 새로 불러온 공고에 관심 공고를 더한 목록. 목록에서 사라진 관심 공고는 저장해 둔 내용으로 보여준다. */
  const notices = computed(() => {
    const list = feed.value?.notices ?? [], keys = new Set(list.map(n => n.key))
    return [...list, ...saved.value.filter(n => !keys.has(n.key))].filter(n => /^https?:\/\//.test(n.url))
  })
  const savedKeys = computed(() => new Set(saved.value.map(n => n.key)))
  const isPast = (n: Notice) => !!n.closes && n.closes < store.today.value

  async function toggle(n: Notice) {
    if (needsSetup.value) return store.say('데이터베이스 설정(SQL)을 한 번 더 실행하면 관심 공고를 저장할 수 있어요')
    const before = saved.value, on = savedKeys.value.has(n.key)
    saved.value = on ? before.filter(x => x.key !== n.key) : [...before, n]
    try { await (on ? repo.unsaveNotice(n.key) : repo.saveNotice(n)) }
    catch (e) {
      saved.value = before
      store.say(errorText(e))
    }
  }
  async function setWorkplace(area: string | null) {
    if (needsSetup.value) throw new FormError('데이터베이스 설정(SQL)을 한 번 더 실행하면 저장할 수 있어요')
    await repo.saveWorkplace(area)
    workplace.value = area
    store.say(area ? `직장 위치를 ${area}로 정했어요` : '직장 위치를 지웠어요')
  }
  const kmOf = (n: Notice) => workplace.value ? nearestKm(workplace.value, n.region, n.areas) : null
  function reset() {
    saved.value = []
    workplace.value = null
    needsSetup.value = false
  }
  return { feed, saved, savedKeys, workplace, needsSetup, loading, error, notices, load, toggle, setWorkplace, isPast, kmOf, reset }
}

let housing: ReturnType<typeof createHousing> | null = null
export const useHousing = () => (housing ??= createHousing())
