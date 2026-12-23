<script setup lang="ts">
import type { Expense, Income } from '~/utils/types'

const store = useStore()
const { client, demo } = useBackend()
const { download } = useBackup()
const working = ref(false)
async function run(job: () => Promise<void>) {
  if (working.value) return
  working.value = true
  try { await job() }
  catch (e) { store.say(e instanceof FormError ? e.message : errorText(e)) }
  finally { working.value = false }
}

const lastBackup = computed(() => {
  const t = store.settings.value?.last_backup_at
  return t ? `마지막 백업: ${longDate(toIso(new Date(t)))}` : '아직 백업한 적이 없어요'
})
const restoreFile = ref<{ name: string, data: ReturnType<typeof parseBackup> } | null>(null)
async function choose(e: Event) {
  const input = e.target as HTMLInputElement, file = input.files?.[0]
  input.value = ''
  if (!file) return
  try { restoreFile.value = { name: file.name, data: parseBackup(await file.text()) } }
  catch (err) { store.say((err as Error).message) }
}
const restore = () => run(async () => {
  await store.repo.importAll(restoreFile.value!.data)
  restoreFile.value = null
  await Promise.all([store.refresh(), loadTrash(), housing.load(), stock.load()])
  store.say('백업을 되돌렸어요')
})

const trash = ref<{ expenses: Expense[], incomes: Income[] }>({ expenses: [], incomes: [] })
const loadTrash = async () => { trash.value = await store.repo.trash() }
onMounted(() => run(loadTrash))
const items = computed(() => [
  ...trash.value.expenses.map(x => ({ table: 'expenses' as const, kind: x.kind === 'saving' ? 'saving' as const : 'expense' as const, x, date: x.spent_on })),
  ...trash.value.incomes.map(x => ({ table: 'incomes' as const, kind: 'income' as const, x, date: x.received_on })),
].sort((a, b) => (b.x.deleted_at ?? '').localeCompare(a.x.deleted_at ?? '')))
const bringBack = (i: (typeof items.value)[number]) => run(async () => {
  await store.repo.setDeleted(i.table, i.x.id, false)
  await Promise.all([loadTrash(), store.refresh()])
  store.say(`${i.x.name} 되살렸어요`)
})

const housing = useHousing(), stock = useStock()
onMounted(housing.load)

const { me } = useMembers()
const { isAdmin, fresh } = useFeedback()

const password = ref('')
const changePassword = () => run(async () => {
  if (password.value.length < 6) throw new FormError('비밀번호는 6자 이상으로 정해 주세요')
  const { error } = await client!.auth.updateUser({ password: password.value })
  if (error) throw error
  password.value = ''
  store.say('비밀번호를 바꿨어요')
})
const logout = () => run(async () => { await client!.auth.signOut({ scope: 'local' }) })
</script>

<template>
  <div class="top"><div><h1>설정</h1></div></div>
  <section class="card set">
    <h2>내 설정</h2>
    <button class="row" @click="store.sheet.value = { kind: 'budget' }">
      <span class="ic"><AppIcon name="book" /></span>
      <span class="m"><b>예산</b><span>홈에서 남은 돈을 계산해요</span></span>
      <b class="num">{{ store.settings.value?.budget ? won(store.settings.value.budget) : '정하기' }}</b><AppIcon name="next" />
    </button>
    <button class="row" @click="store.sheet.value = { kind: 'workplace' }">
      <span class="ic"><AppIcon name="pin" /></span>
      <span class="m"><b>직장 위치</b><span>청약 공고까지의 거리를 보여줘요</span></span>
      <b>{{ housing.workplace.value ?? '정하기' }}</b><AppIcon name="next" />
    </button>
    <button class="row" @click="store.sheet.value = { kind: 'nav-order' }">
      <span class="ic"><AppIcon name="menu" /></span>
      <span class="m"><b>메뉴 순서</b><span>자주 쓰는 메뉴를 앞으로 옮겨요</span></span>
      <AppIcon name="next" />
    </button>
  </section>
  <section class="card">
    <NuxtLink class="row" to="/feedback">
      <span class="ic"><AppIcon name="chat" /></span>
      <span class="m"><b>의견 보내기</b><span>{{ isAdmin ? '들어온 의견을 보고 답해요' : '불편한 점이나 바라는 기능을 알려주세요' }}</span></span>
      <b v-if="fresh" class="badge">새 의견 {{ fresh }}</b><AppIcon name="next" />
    </NuxtLink>
    <NuxtLink class="row" to="/install">
      <span class="ic"><AppIcon name="tel" /></span>
      <span class="m"><b>앱처럼 설치하기</b><span>갤럭시, 아이폰, 윈도우, 맥북에 설치하는 방법이에요</span></span>
      <AppIcon name="next" />
    </NuxtLink>
  </section>
  <section class="card stack">
    <h2>백업과 되돌리기</h2>
    <p class="sub">지출, 정기결제, 모은 돈, 부수입, 관심 공고, 창고를 파일 하나로 내려받아요. 파일에는 내 돈 기록이 그대로 들어 있으니 공개된 곳에 올리지 마세요. {{ lastBackup }}</p>
    <div class="btns">
      <button class="btn" :disabled="working" @click="run(download)"><AppIcon name="down" />백업 내려받기</button>
      <label class="btn soft" style="cursor:pointer">백업 파일 고르기<input type="file" accept="application/json,.json" style="position:absolute;opacity:0;width:1px;min-height:1px;height:1px" @change="choose"></label>
    </div>
    <div v-if="restoreFile" class="info">
      <p><b>{{ restoreFile.name }}</b></p>
      <p>지출과 모은 돈 {{ restoreFile.data.expenses.length }}건, 정기결제 {{ restoreFile.data.recurring.length }}건, 부수입 {{ restoreFile.data.incomes.length }}건이 들어 있어요. 같은 기록은 백업한 때의 내용으로 바뀌고, 그 뒤에 새로 쓴 기록은 그대로 남아요.</p>
      <div class="btns" style="margin-top:10px"><button class="btn" :disabled="working" @click="restore">되돌리기</button><button class="btn soft" @click="restoreFile = null">취소</button></div>
    </div>
  </section>
  <section class="card">
    <h2>휴지통</h2><p class="sub">지운 내역은 30일 뒤에 완전히 사라져요</p>
    <ul>
      <li v-for="i in items" :key="i.x.id" class="row">
        <CategoryTile :category="i.x.category" :kind="i.kind" />
        <span class="m"><b>{{ i.x.name }}</b><span>{{ longDate(i.date) }}, {{ won(i.x.amount) }}</span></span>
        <button class="ok" :disabled="working" @click="bringBack(i)">되살리기</button>
      </li>
    </ul>
    <p v-if="!items.length" class="empty">비어 있어요</p>
  </section>
  <MemberList v-if="me?.is_admin" />
  <section v-if="!demo" class="card stack">
    <h2>계정</h2>
    <form @submit.prevent="changePassword">
      <label class="fld">새 비밀번호<input v-model="password" type="password" autocomplete="new-password" minlength="6"></label>
      <div class="btns"><button class="btn soft" :disabled="working || !password">비밀번호 바꾸기</button><button type="button" class="btn del" @click="logout">로그아웃</button></div>
    </form>
  </section>
</template>
