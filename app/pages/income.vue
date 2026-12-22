<script setup lang="ts">
const store = useStore()
const month = store.thisMonth
const pending = computed(() => store.incomes.value.filter(x => x.pending).sort((a, b) => a.received_on.localeCompare(b.received_on)))
const received = computed(() => store.incomes.value.filter(x => !x.pending))
const year = computed(() => month.value.slice(0, 4))
const thisYear = computed(() => received.value.filter(x => x.received_on.startsWith(year.value)))
const inMonth = (ym: string) => received.value.filter(x => monthOf(x.received_on) === ym)
const six = computed(() => [-5, -4, -3, -2, -1, 0].map((k) => { const ym = addMonths(month.value, k); return { ym, amount: sum(inMonth(ym)) } }))
const max = computed(() => Math.max(1, ...six.value.map(x => x.amount)))
const recent = computed(() => received.value.filter(x => monthOf(x.received_on) >= six.value[0]!.ym))
const byWork = computed(() => totalsBy(recent.value))
const shown = ref(6)
const groups = computed(() => [...new Set(received.value.map(x => monthOf(x.received_on)))].map(ym => ({ ym, list: inMonth(ym) })))
const man = (n: number) => String(Math.round(n / 1000) / 10)
</script>

<template>
  <div class="top">
    <div><h1>부수입</h1><p class="sub">월급 말고 따로 번 돈을 모아 봐요</p></div>
    <button class="btn add" @click="store.sheet.value = { kind: 'income' }"><AppIcon name="plus" />부수입 입력</button>
  </div>
  <div class="stats">
    <div class="key"><span>{{ Number(month.slice(5)) }}월에 받은 돈</span><b>{{ won(sum(inMonth(month))) }}</b><p>{{ inMonth(month).length }}건</p></div>
    <div><span>입금 예정</span><b>{{ won(sum(pending)) }}</b><p>{{ pending.length }}건</p></div>
    <div><span>{{ year }}년 합계</span><b>{{ won(sum(thisYear)) }}</b><p>기록한 {{ thisYear.length }}건</p></div>
  </div>
  <div class="g2">
    <div class="col">
      <section v-if="pending.length" class="card">
        <div class="head"><h2>아직 못 받은 돈</h2></div>
        <ul><IncomeRow v-for="x in pending" :key="x.id" :income="x" /></ul>
      </section>
      <section class="card">
        <div class="head"><h2>받은 내역</h2></div>
        <template v-for="g in groups.slice(0, shown)" :key="g.ym">
          <p class="day"><span>{{ monthLabel(g.ym) }}</span><span class="num">{{ won(sum(g.list)) }}</span></p>
          <ul><IncomeRow v-for="x in g.list" :key="x.id" :income="x" /></ul>
        </template>
        <button v-if="groups.length > shown" class="btn soft" style="width:100%;margin-top:14px" @click="shown += 12">이전 달 더 보기</button>
        <p v-if="!groups.length" class="empty">첫 부수입을 입력해 보세요</p>
      </section>
    </div>
    <div class="col">
      <section class="card">
        <h2>최근 여섯 달</h2><p class="sub">받은 돈 기준, 단위 만원</p>
        <div class="vb">
          <div v-for="x in six" :key="x.ym" :class="{ now: x.ym === month }" :title="`${monthLabel(x.ym)} ${won(x.amount)}`">
            <span>{{ man(x.amount) }}</span><i :style="{ height: `${x.amount / max * 82}%` }" />
          </div>
        </div>
        <div class="vx"><span v-for="x in six" :key="x.ym">{{ Number(x.ym.slice(5)) }}월</span></div>
      </section>
      <section class="card">
        <div class="head"><h2>어떤 일로 벌었을까</h2><span class="sub">최근 여섯 달</span></div>
        <CategoryBar v-for="c in byWork" :key="c.category" v-bind="c" kind="income" :max="byWork[0]!.amount" :total="sum(recent)" />
        <p v-if="!byWork.length" class="empty">아직 기록이 없어요</p>
      </section>
      <section class="card"><h2>세금 메모</h2><p class="sub" style="margin-top:8px">부업으로 번 돈은 다음 해 5월에 종합소득세 신고가 필요할 수 있어요. 여기 적어 두면 한 해 합계를 바로 확인할 수 있어요.</p></section>
    </div>
  </div>
</template>
