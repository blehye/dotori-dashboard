<script setup lang="ts">
const store = useStore()
const { due: backupDue, download } = useBackup()
const month = store.thisMonth, today = store.today
const m = computed(() => Number(month.value.slice(5)))
const entries = computed(() => store.entriesOf(month.value))
const total = computed(() => sum(entries.value))
const budget = computed(() => store.settings.value?.budget ?? 0)
const left = computed(() => budget.value - total.value)
const used = computed(() => Math.round(total.value / budget.value * 100))
/** 오늘까지 넣어서 센, 이번 달에 남은 날 */
const daysLeft = computed(() => daysBetween(today.value, lastOf(month.value)) + 1)
const byCategory = computed(() => totalsBy(entries.value))
const earned = computed(() => sum(store.incomes.value.filter(x => !x.pending && monthOf(x.received_on) === month.value)))
const pending = computed(() => store.incomes.value.filter(x => x.pending).sort((a, b) => a.received_on.localeCompare(b.received_on)))
const nextIncome = computed(() => {
  const x = pending.value[0]
  return x ? `${longDate(x.received_on).replace(/ .요일$/, '')} ${x.name}` : '예정된 입금이 없어요'
})
const setBudget = () => { store.sheet.value = { kind: 'budget' } }

const upcoming = computed(() => store.activeRecurring.value
  .map(r => ({ r, date: nextPayment(r, today.value) })).sort((a, b) => a.date.localeCompare(b.date))
  .map(x => ({ ...x, days: daysBetween(today.value, x.date) })))
/** 이번 달에 아직 남은 결제. 오늘 결제는 이미 쓴 돈에 들어 있다. */
const due = computed(() => dueIn(upcoming.value.filter(x => x.days > 0 && (!x.r.ends_on || x.date <= x.r.ends_on)), month.value))
const dueTotal = computed(() => sum(due.value.map(x => x.r)))
const dueNames = computed(() => {
  const names = due.value.slice(0, 2).map(x => `${Number(x.date.slice(8))}일 ${x.r.name}`).join(', ')
  return due.value.length > 2 ? `${names} 외 ${due.value.length - 2}건` : names || '이번 달에는 더 없어요'
})
const perDay = computed(() => dailyLimit(left.value, dueTotal.value, daysLeft.value))
const dayNum = computed(() => Number(today.value.slice(8)))
const before = computed(() => untilDay(store.entriesOf(addMonths(month.value, -1)), dayNum.value))
const diff = computed(() => total.value - sum(before.value))
const tip = computed(() => homeTip({ entries: entries.value, before: before.value, day: dayNum.value, daysLeft: daysLeft.value, budget: budget.value, due: dueTotal.value }))
const { waiting } = useMembers()
const housing = useHousing()
onMounted(housing.load)
/** 관심 공고를 먼저, 그다음 마감이 가까운 공고 */
const closing = computed(() => housing.notices.value
  .filter(n => n.closes && !housing.isPast(n) && (housing.savedKeys.value.has(n.key) || !n.special))
  .map(n => ({ n, liked: housing.savedKeys.value.has(n.key), days: daysBetween(today.value, n.closes!) }))
  .sort((a, b) => Number(b.liked) - Number(a.liked) || a.days - b.days))

// 날짜별 지출. 달력과 막대 중 고른 것은 다른 화면에 다녀와도 그대로 둔다.
const view = useState<'calendar' | 'bars'>('home-view', () => 'calendar')
const day = ref(today.value)
// 날이 바뀌면 오늘로 돌아온다. 어제 골라 둔 날짜로 새 지출이 들어가지 않게 한다.
watch(today, (now) => { day.value = now })
// 날짜를 고르면서 바로 입력창을 열기도 하므로, 창이 뜨기 전에 값이 들어가도록 곧바로 옮긴다.
watch(day, (d) => { store.pickedDay.value = d }, { immediate: true, flush: 'sync' })
onUnmounted(() => { store.pickedDay.value = '' })
/** 오늘 결제는 이미 가계부에 들어가 있으므로 내일부터만 센다. */
const payments = computed(() => upcoming.value.filter(x => x.days > 0))
function namesByDate(list: { date: string, name: string }[]) {
  const map: Record<string, string[]> = {}
  for (const x of list) (map[x.date] ??= []).push(x.name)
  return map
}
const paymentNames = computed(() => namesByDate(payments.value.map(x => ({ date: x.date, name: x.r.name }))))
// 달력 칸은 좁으니 제목 앞의 [정정공고] 같은 말머리는 뺀다.
const deadlineNames = computed(() => namesByDate(closing.value.map(x => ({ date: x.n.closes!, name: x.n.title.replace(/^(\[[^\]]*\]\s*)+/, '') }))))
const dayEntries = computed(() => entries.value.filter(e => e.date === day.value))
const dayPayments = computed(() => payments.value.filter(x => x.date === day.value))
const dayClosing = computed(() => closing.value.filter(x => x.n.closes === day.value))
const dayEmpty = computed(() => !dayEntries.value.length && !dayPayments.value.length && !dayClosing.value.length)
const dayTotal = computed(() => day.value <= today.value ? spentWon(sum(dayEntries.value)) : dayEmpty.value ? '' : '예정된 일')
/** 달력에서 아무것도 없는 날을 누르면 바로 지출을 적는다. 앞날에는 지출을 적을 수 없으니 고르기만 한다. */
function pickDay(date: string) {
  day.value = date
  if (dayEmpty.value && date <= today.value) store.sheet.value = { kind: 'expense' }
}
const MANY = 5
const backup = () => download().catch(e => store.say(errorText(e)))
</script>

<template>
  <section class="mhero">
    <div class="mt"><h1>{{ m }}월</h1><svg aria-hidden="true"><use href="#i-acorn" /></svg></div>
    <span>쓴 돈</span>
    <p class="big">{{ won(total) }}</p>
    <button v-if="budget" aria-label="한 달 예산 바꾸기" @click="setBudget">
      <span class="meter" role="img" :aria-label="`예산의 ${used}% 사용`"><i :style="{ width: `${Math.min(100, used)}%` }" /></span>
      <span class="ends"><span>{{ left >= 0 ? `${won(left)} 남음` : `${won(-left)} 넘음` }}</span><span>{{ perDay ? `하루 ${won(perDay)}까지 괜찮아요` : `예산 ${won(budget)}` }}</span></span>
    </button>
    <button v-else class="link" @click="setBudget">한 달 예산 정하기</button>
  </section>
  <div class="top wide">
    <div><h1>{{ monthLabel(month) }}</h1><p class="sub">{{ longDate(today) }}, 이번 달 {{ daysLeft }}일 남음</p></div>
    <button class="btn add" @click="store.sheet.value = { kind: 'expense' }"><AppIcon name="plus" />지출 입력</button>
  </div>
  <InstallHint />
  <p v-if="backupDue" class="warn"><span>한 달 넘게 백업하지 않았어요.</span><button class="btn soft" @click="backup">지금 백업하기</button></p>
  <p v-if="waiting" class="warn"><span>승인을 기다리는 사람이 {{ waiting }}명 있어요.</span><NuxtLink class="btn soft" to="/settings">확인하기</NuxtLink></p>
  <section class="stats four wide" aria-label="이번 달 요약">
    <div><span>쓴 돈</span><b>{{ won(total) }}</b><p>{{ budget ? `예산 ${won(budget)}의 ${used}%` : '이번 달 지출' }}</p></div>
    <button class="key" @click="setBudget">
      <template v-if="perDay"><span>하루에 쓸 수 있는 돈</span><b>{{ won(perDay) }}</b><p>{{ won(left) }} 남음{{ dueTotal ? ', 나갈 결제는 뺐어요' : '' }}</p></template>
      <template v-else-if="budget"><span>{{ left >= 0 ? '남은 예산' : '넘은 예산' }}</span><b>{{ won(Math.abs(left)) }}</b><p>{{ left > 0 ? '나갈 결제를 내면 거의 남지 않아요' : '눌러서 예산을 바꿀 수 있어요' }}</p></template>
      <template v-else><span>남은 예산</span><b>예산 정하기</b><p>정하면 하루에 쓸 돈을 알려줘요</p></template>
    </button>
    <div><span>곧 나갈 결제</span><b>{{ won(dueTotal) }}</b><p>{{ dueNames }}</p></div>
    <NuxtLink to="/ledger"><span>지난달 이맘때보다</span>
      <template v-if="before.length"><b>{{ won(Math.abs(diff)) }} {{ diff > 0 ? '많아요' : '적어요' }}</b><p>지난달에는 {{ won(total - diff) }} 썼어요</p></template>
      <template v-else><b>기록 없음</b><p>다음 달부터 비교해서 보여줘요</p></template>
    </NuxtLink>
  </section>
  <CutTip v-if="tip" :tip="tip" />

  <div class="g2 home-main">
    <section class="card days">
      <div class="head">
        <h2>날짜별 지출</h2>
        <div class="seg" role="group" aria-label="보기 방식">
          <button :aria-pressed="view === 'calendar'" @click="view = 'calendar'">달력</button><button :aria-pressed="view === 'bars'" @click="view = 'bars'">막대</button>
        </div>
      </div>
      <DayCalendar v-if="view === 'calendar'" :ym="month" :entries="entries" :selected="day" :payments="paymentNames" :deadlines="deadlineNames" @pick="pickDay" @move="day = $event" />
      <DayBars v-else :ym="month" :entries="entries" :selected="day" @pick="day = $event" />
    </section>
    <div class="col">
      <section class="card" aria-live="polite">
        <div class="head"><h2>{{ longDate(day) }}</h2><b class="num">{{ dayTotal }}</b></div>
        <ul class="lines">
          <EntryRow v-for="e in dayEntries" :key="e.id" :entry="e" plain />
          <li v-for="{ r } in dayPayments" :key="r.id">
            <button class="row" @click="store.sheet.value = { kind: 'recurring', item: r }"><span class="m"><b>{{ r.name }}</b><span>결제 예정</span></span><span class="num">{{ won(r.amount) }}</span></button>
          </li>
          <li v-for="{ n } in dayClosing.slice(0, MANY)" :key="n.key + n.url">
            <a class="row" :href="n.url" target="_blank" rel="noopener noreferrer"><span class="m"><b>{{ n.title }}</b><span>청약 접수 마감</span></span></a>
          </li>
          <li v-if="dayClosing.length > MANY"><NuxtLink class="row" to="/housing"><span class="m"><b>이날 마감되는 청약 {{ dayClosing.length - MANY }}개 더 보기</b></span></NuxtLink></li>
        </ul>
        <p v-if="dayEmpty" class="none">{{ day > today ? '아직 예정된 일이 없어요' : '한 푼도 안 쓴 날이에요' }}</p>
      </section>
      <section class="card">
        <div class="head"><h2>분류별 지출</h2><NuxtLink to="/ledger">가계부 보기</NuxtLink></div>
        <CategoryBar v-for="c in byCategory.slice(0, 6)" :key="c.category" v-bind="c" :max="byCategory[0]!.amount" :total="total" />
        <p v-if="!byCategory.length" class="none">이번 달 지출을 입력하면 여기에 보여요</p>
      </section>
    </div>
  </div>

  <section class="stats two-up narrow" aria-label="부수입">
    <NuxtLink to="/income"><span>부수입</span><b>{{ won(earned) }}</b><p>이번 달 받은 돈</p></NuxtLink>
    <NuxtLink to="/income"><span>입금 예정</span><b>{{ won(sum(pending)) }}</b><p>{{ nextIncome }}</p></NuxtLink>
  </section>
  <div class="g2 half">
    <section class="card">
      <div class="head"><h2>다가오는 결제</h2><button class="link" @click="store.sheet.value = { kind: 'recurring' }">추가하기</button></div>
      <ul class="lines">
        <li v-for="{ r, date, days } in upcoming.slice(0, 4)" :key="r.id">
          <button class="row" @click="store.sheet.value = { kind: 'recurring', item: r }">
            <span class="dday" :class="{ hot: days <= 3 }">{{ dday(days) }}</span>
            <span class="m"><b>{{ r.name }}</b><span>{{ longDate(date) }}{{ (r.every ?? 1) > 1 ? `, ${everyLabel(r.every)}` : '' }}</span></span><span class="num">{{ won(r.amount) }}</span>
          </button>
        </li>
      </ul>
      <p v-if="!upcoming.length" class="none">구독이나 통신비를 한 번만 등록하면 매달 자동으로 들어가요</p>
    </section>
    <section class="card">
      <div class="head"><h2>곧 마감되는 청약</h2><NuxtLink to="/housing">청약 보기</NuxtLink></div>
      <ul class="lines">
        <li v-for="{ n, liked, days } in closing.slice(0, 4)" :key="n.key + n.url">
          <a class="row" :href="n.url" target="_blank" rel="noopener noreferrer">
            <span class="dday" :class="{ hot: days <= 3 }">{{ dday(days) }}</span>
            <span class="m"><b>{{ n.title }}</b><span>{{ liked ? '관심 공고, ' : '' }}{{ n.region }} {{ n.type === '기타' ? n.agency : n.type }}</span></span>
          </a>
        </li>
      </ul>
      <p v-if="!closing.length" class="none">{{ housing.loading.value ? '공고를 불러오는 중이에요' : '마감일이 확인된 공고가 없어요' }}</p>
    </section>
  </div>
</template>
