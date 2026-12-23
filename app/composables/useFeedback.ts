import type { Feedback, FeedbackStatus } from '~/utils/types'

function createFeedback() {
  const { repo, demo } = useBackend()
  const store = useStore()
  const { me } = useMembers()
  const items = ref<Feedback[]>([])
  /** schema.sql 을 다시 실행해야 의견을 주고받을 수 있다. */
  const needsSetup = ref(false)
  const loaded = ref(false)
  const error = ref('')
  const lastScreen = ref('')

  /** 예시 데이터에서는 관리자 화면도 둘러볼 수 있다. */
  const isAdmin = computed(() => demo || !!me.value?.is_admin)
  const mine = computed(() => items.value.filter(f => f.user_id === (demo ? DEMO_ME : me.value?.user_id)))
  const fresh = computed(() => isAdmin.value ? items.value.filter(isFresh).length : 0)

  async function load() {
    try {
      const list = await repo.feedback()
      needsSetup.value = !list
      items.value = list ?? []
      loaded.value = true
      error.value = ''
    }
    catch (e) { error.value = errorText(e) }
  }
  /** 메뉴에 띄울 숫자는 관리자만 쓰므로 다른 사람은 읽지 않는다. */
  const check = async () => { if (isAdmin.value) await load() }

  async function send(x: Parameters<typeof repo.sendFeedback>[0]) {
    await repo.sendFeedback(x)
    await load()
    store.say('의견을 보냈어요. 고마워요!')
  }
  async function answer(f: Feedback, status: FeedbackStatus, reply: string) {
    await repo.answerFeedback(f.id, status, reply)
    await load()
    store.say('저장했어요')
  }
  function reset() {
    items.value = []
    needsSetup.value = loaded.value = false
    error.value = lastScreen.value = ''
  }
  return { items, mine, fresh, isAdmin, needsSetup, loaded, error, lastScreen, load, check, send, answer, reset }
}

let state: ReturnType<typeof createFeedback> | null = null
export const useFeedback = () => (state ??= createFeedback())
