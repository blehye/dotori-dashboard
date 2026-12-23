import type { Member, MemberStatus } from '~/utils/types'

const COLS = 'user_id,username,status,is_admin,created_at'

function createMembers() {
  const { client } = useBackend()
  const me = ref<Member | null>(null)
  const members = ref<Member[]>([])
  const waiting = computed(() => members.value.filter(m => m.status === 'pending').length)
  /** schema.sql 을 아직 다시 실행하지 않았으면 예전처럼 한 명이 쓰는 앱으로 본다. */
  const legacy = ref(false)

  async function loadMe(userId: string) {
    try {
      me.value = await run(client!.from('profiles').select(COLS).eq('user_id', userId).maybeSingle()) as Member | null
      legacy.value = false
    }
    catch (e) {
      if (!isMissingTable(e)) throw e
      legacy.value = true
    }
  }
  /** 승인된 사람인지 확인한다. 실제로 막는 것은 데이터베이스 규칙이고, 여기서는 보여줄 화면만 고른다. */
  async function allowed(userId: string): Promise<boolean> {
    if (me.value?.user_id !== userId || me.value.status !== 'approved') await loadMe(userId)
    return legacy.value || me.value?.status === 'approved'
  }
  async function load() {
    if (!me.value?.is_admin) return
    members.value = await run(client!.from('profiles').select(COLS).order('created_at').limit(1000)) as Member[]
  }
  async function setStatus(m: Member, status: Exclude<MemberStatus, 'pending'>) {
    await run(client!.rpc('set_member_status', { p_user: m.user_id, p_status: status }))
    await load()
  }
  function reset() {
    me.value = null
    members.value = []
  }
  return { me, legacy, members, waiting, allowed, load, setStatus, reset }
}

let state: ReturnType<typeof createMembers> | null = null
export const useMembers = () => (state ??= createMembers())
