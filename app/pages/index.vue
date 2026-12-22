<script setup lang="ts">
const store = useStore()
const { due, download } = useBackup()
const { demo } = useBackend()
const month = store.thisMonth
const entries = computed(() => store.entriesOf(month.value))
const total = computed(() => sum(entries.value))
const budget = computed(() => store.settings.value?.budget ?? 0)
const left = computed(() => budget.value - total.value)
const top = computed(() => totalsBy(entries.value).slice(0, 5))
const upcoming = computed(() => store.activeRecurring.value
  .map(r => ({ r, date: nextPayment(r, store.today.value) })).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
  .map(x => ({ ...x, days: daysBetween(store.today.value, x.date) })))
const earned = computed(() => sum(store.incomes.value.filter(x => !x.pending && monthOf(x.received_on) === month.value)))
const pending = computed(() => sum(store.incomes.value.filter(x => x.pending)))
const m = computed(() => Number(month.value.slice(5)))
const { waiting } = useMembers()
const housing = useHousing()
onMounted(housing.load)
/** 관심 공고를 먼저, 그다음 마감이 가까운 공고 */
const closing = computed(() => housing.notices.value
  .filter(n => n.closes && !housing.isPast(n) && (housing.savedKeys.value.has(n.key) || !n.special))
  .map(n => ({ n, liked: housing.savedKeys.value.has(n.key), days: daysBetween(store.today.value, n.closes!) }))
  .sort((a, b) => Number(b.liked) - Number(a.liked) || a.days - b.days).slice(0, 4))
const backup = () => download().catch(e => store.say(errorText(e)))
</script>

<template>
  <div class="top"><div><h1>오늘도 알뜰하게</h1><p class="sub">{{ longDate(store.today.value) }}{{ demo ? ', 예시 데이터로 둘러보는 중' : '' }}</p></div></div>
  <p v-if="due" class="warn"><span>한 달 넘게 백업하지 않았어요.</span><button class="btn soft" @click="backup">지금 백업하기</button></p>
  <p v-if="waiting" class="warn"><span>승인을 기다리는 사람이 {{ waiting }}명 있어요.</span><NuxtLink class="btn soft" style="text-decoration:none" to="/settings">확인하기</NuxtLink></p>
  <section class="hero">
    <svg viewBox="0 0 260 220" aria-hidden="true"><use href="#i-pig" /></svg>
    <div class="t">
      <h2>{{ m }}월에 쓴 돈</h2>
      <p class="big">{{ won(total) }}</p>
      <template v-if="budget">
        <div class="meter" role="img" :aria-label="`예산의 ${Math.round(total / budget * 100)}% 사용`"><i :style="{ width: `${Math.min(100, total / budget * 100)}%` }" /></div>
        <p><b>{{ left >= 0 ? `${won(left)} 남았어요` : `${won(-left)} 넘었어요` }}</b></p>
      </template>
      <button class="link" @click="store.sheet.value = { kind: 'budget' }">{{ budget ? `한 달 예산 ${won(budget)} 바꾸기` : '한 달 예산 정하기' }}</button>
    </div>
  </section>
  <section class="card extra">
    <span class="ic" style="--t:#fff"><AppIcon name="coin" /></span>
    <div><span>{{ m }}월 부수입</span><b>{{ won(earned) }}</b></div>
    <div><span>입금 예정</span><b>{{ won(pending) }}</b></div>
    <NuxtLink class="btn" to="/income">부수입 보기</NuxtLink>
  </section>
  <div class="g2 eq">
    <section class="card">
      <div class="head"><h2>어디에 많이 썼을까</h2><NuxtLink to="/ledger">가계부 보기</NuxtLink></div>
      <CategoryBar v-for="c in top" :key="c.category" v-bind="c" :max="top[0]!.amount" :total="total" />
      <p v-if="!top.length" class="empty">이번 달 지출을 입력하면 여기에 보여요</p>
    </section>
    <section class="card">
      <div class="head"><h2>다가오는 결제</h2><button class="link" @click="store.sheet.value = { kind: 'recurring' }">추가하기</button></div>
      <ul>
        <li v-for="{ r, date, days } in upcoming" :key="r.id">
          <button class="row" @click="store.sheet.value = { kind: 'recurring', item: r }">
            <span class="dday" :class="{ hot: days <= 3 }">{{ dday(days) }}</span>
            <span class="m"><b>{{ r.name }}</b><span>{{ longDate(date) }}</span></span><span class="num">{{ won(r.amount) }}</span>
          </button>
        </li>
      </ul>
      <p v-if="!upcoming.length" class="empty">구독이나 통신비를 한 번만 등록하면 매달 자동으로 들어가요</p>
    </section>
  </div>
  <div class="g2 eq">
    <section class="card">
      <div class="head"><h2>최근 내역</h2></div>
      <ul><EntryRow v-for="e in entries.slice(0, 5)" :key="e.id" :entry="e" /></ul>
      <p v-if="!entries.length" class="empty">아직 입력한 내역이 없어요</p>
    </section>
    <section class="card">
      <div class="head"><h2>곧 마감되는 청약</h2><NuxtLink to="/housing">청약 보기</NuxtLink></div>
      <ul>
        <li v-for="{ n, liked, days } in closing" :key="n.key + n.url">
          <a class="row" style="color:inherit;text-decoration:none" :href="n.url" target="_blank" rel="noopener noreferrer">
            <span class="dday" :class="{ hot: days <= 3 }">{{ dday(days) }}</span>
            <span class="m"><b>{{ n.title }}</b><span>{{ liked ? '관심 공고, ' : '' }}{{ n.region }} {{ n.type === '기타' ? n.agency : n.type }}</span></span>
          </a>
        </li>
      </ul>
      <p v-if="!closing.length" class="empty">{{ housing.loading.value ? '공고를 불러오는 중이에요' : '마감일이 확인된 공고가 없어요' }}</p>
    </section>
  </div>
</template>
