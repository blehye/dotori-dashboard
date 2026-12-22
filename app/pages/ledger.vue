<script setup lang="ts">
const store = useStore()
const ym = ref(store.thisMonth.value)
const category = ref(''), day = ref(''), query = ref(''), showAll = ref(false)
const listCard = useTemplateRef<HTMLElement>('listCard')
watch(ym, (m) => { day.value = ''; showAll.value = false; store.openMonth(m) }, { immediate: true })

const loaded = computed(() => !!store.months.value[ym.value])
const isNow = computed(() => ym.value === store.thisMonth.value)
const entries = computed(() => store.entriesOf(ym.value))
const total = computed(() => sum(entries.value))
const fixed = computed(() => sum(entries.value.filter(e => e.recurringId)))
const days = computed(() => lastDay(ym.value))
const passed = computed(() => isNow.value ? Number(store.today.value.slice(8)) : days.value)
const compare = computed(() => {
  const prev = sum(store.entriesOf(addMonths(ym.value, -1)).filter(e => Number(e.date.slice(8)) <= passed.value))
  if (!prev) return '지난달 기록이 없어요'
  const d = total.value - prev
  return `지난달${isNow.value ? ' 같은 날까지' : ''}보다 ${won(Math.abs(d))} ${d <= 0 ? '적어요' : '많아요'}`
})
const byCategory = computed(() => totalsBy(entries.value))

const filtered = computed(() => entries.value.filter(e => (!category.value || e.category === category.value)
  && (!day.value || e.date === day.value) && (!query.value.trim() || e.name.toLowerCase().includes(query.value.trim().toLowerCase()))))
const groups = computed(() => {
  const m = new Map<string, typeof entries.value>()
  for (const e of filtered.value) m.set(e.date, [...(m.get(e.date) ?? []), e])
  return [...m]
})
const filtering = computed(() => !!(category.value || day.value || query.value))
const visible = computed(() => filtering.value || showAll.value || groups.value.length <= 9 ? groups.value : groups.value.slice(0, 7))
const clear = () => { category.value = day.value = query.value = '' }
const toList = () => { if (innerWidth <= 1020) listCard.value?.scrollIntoView({ block: 'start' }) }
const pickCategory = (c: string) => { category.value = category.value === c ? '' : c; if (category.value) toList() }
const pickDay = (d: string) => { day.value = day.value === d ? '' : d; if (day.value) toList() }

const daily = computed(() => Array.from({ length: days.value }, (_, i) => {
  const date = dayInMonth(ym.value, i + 1)
  return { date, n: i + 1, amount: sum(entries.value.filter(e => e.date === date)) }
}))
// 눈금은 1, 2, 5 단위로 떨어지게 잡는다.
const step = computed(() => {
  const raw = Math.max(...daily.value.map(d => d.amount), 10000) / 3, p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 5, 10].map(k => k * p).find(s => s >= raw)!
})
const max = computed(() => Math.max(1, Math.ceil(Math.max(...daily.value.map(d => d.amount), 1) / step.value)) * step.value)
const lines = computed(() => Array.from({ length: Math.round(max.value / step.value) }, (_, i) => (i + 1) * step.value))
const axis = (v: number) => v >= 10000 ? `${v / 10000}만` : `${v / 1000}천`
const hover = ref(0)
const recurring = computed(() => [...store.activeRecurring.value].sort((a, b) => a.day - b.day))
</script>

<template>
  <div class="top">
    <div><h1>가계부</h1></div>
    <div class="month">
      <button aria-label="이전 달" @click="ym = addMonths(ym, -1)"><AppIcon name="prev" /></button>
      <b>{{ monthLabel(ym) }}</b>
      <button aria-label="다음 달" :disabled="isNow" @click="ym = addMonths(ym, 1)"><AppIcon name="next" /></button>
    </div>
  </div>
  <p v-if="!loaded" class="empty">불러오는 중이에요</p>
  <template v-else>
    <div class="stats">
      <div style="--c:var(--sky)"><span>총지출</span><b>{{ won(total) }}</b><p>{{ compare }}</p></div>
      <div style="--c:var(--butter)"><span>정기결제</span><b>{{ won(fixed) }}</b><p>전체의 {{ total ? Math.round(fixed / total * 100) : 0 }}%</p></div>
      <div style="--c:var(--pink)"><span>하루 평균</span><b>{{ won((total - fixed) / passed) }}</b><p>정기결제 제외</p></div>
    </div>
    <div class="g2">
      <section ref="listCard" class="card">
        <div class="head"><h2>지출 내역</h2><button v-if="filtering" class="link" @click="clear">전체 보기</button></div>
        <div class="tools">
          <input v-model="query" type="search" placeholder="내역 검색" aria-label="내역 검색">
          <select v-model="category" aria-label="분류">
            <option value="">모든 분류</option>
            <option v-for="(c, key) in EXPENSE_CATEGORIES" :key="key" :value="key">{{ c.label }}</option>
          </select>
        </div>
        <template v-for="[date, list] in visible" :key="date">
          <p class="day"><span>{{ longDate(date) }}</span><span class="num">{{ won(sum(list)) }}</span></p>
          <ul><EntryRow v-for="e in list" :key="e.id" :entry="e" /></ul>
        </template>
        <button v-if="visible.length < groups.length" class="btn soft" style="width:100%;margin-top:14px" @click="showAll = true">이전 {{ groups.length - visible.length }}일 더 보기</button>
        <p v-if="!groups.length" class="empty">{{ filtering ? '조건에 맞는 내역이 없어요' : '이 달에는 입력한 내역이 없어요' }}</p>
      </section>
      <div class="col">
        <section class="card">
          <h2>날짜별 지출</h2><p class="sub">막대를 누르면 그날 내역만 보여요</p>
          <div class="plot" @pointerleave="hover = 0">
            <template v-for="v in lines" :key="v"><hr :style="{ bottom: `${v / max * 100}%` }"><span class="tick" :style="{ bottom: `${v / max * 100}%` }">{{ axis(v) }}</span></template>
            <div class="bars">
              <button
                v-for="d in daily" :key="d.n" :aria-label="`${d.n}일 ${won(d.amount)}`" :aria-pressed="day === d.date" :disabled="d.date > store.today.value"
                @click="pickDay(d.date)" @pointerenter="hover = d.n" @focus="hover = d.n"
              ><i :style="{ height: `${d.amount / max * 100}%` }" /></button>
            </div>
            <span v-if="hover && daily[hover - 1]" class="tip" :style="{ left: `${Math.min(88, Math.max(8, (hover - 0.5) / days * 100))}%` }">{{ hover }}일 {{ won(daily[hover - 1]!.amount) }}</span>
          </div>
          <div class="xs"><span>1일</span><span>{{ Math.round(days / 2) }}일</span><span>{{ days }}일</span></div>
        </section>
        <section class="card">
          <div class="head"><h2>분류별 지출</h2></div>
          <CategoryBar
            v-for="c in byCategory" :key="c.category" v-bind="c" :max="byCategory[0]!.amount" :total="total"
            selectable :selected="category === c.category" @pick="pickCategory(c.category)"
          />
          <p v-if="!byCategory.length" class="empty">아직 지출이 없어요</p>
        </section>
        <section class="card">
          <div class="head"><h2>정기결제</h2><button class="link" @click="store.sheet.value = { kind: 'recurring' }">추가하기</button></div>
          <p class="sub">한 달에 {{ won(sum(recurring)) }}, 결제일이 되면 가계부에 자동으로 들어가요</p>
          <ul>
            <li v-for="r in recurring" :key="r.id">
              <button class="row" @click="store.sheet.value = { kind: 'recurring', item: r }">
                <CategoryTile :category="r.category" /><span class="m"><b>{{ r.name }}</b><span>매달 {{ r.day }}일</span></span><span class="num">{{ won(r.amount) }}</span>
              </button>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </template>
</template>
