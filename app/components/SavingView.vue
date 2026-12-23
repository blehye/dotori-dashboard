<script setup lang="ts">
// 가계부의 모은 돈. 쓴 돈과 따로 세고, 넣은 금액만 보여준다.
const props = defineProps<{ ym: string }>()
const store = useStore()
const entries = computed(() => store.savingsOf(props.ym))
const year = computed(() => props.ym.slice(0, 4))
const yearly = computed(() => Array.from({ length: 12 }, (_, i) => store.savingsOf(addMonths(`${year.value}-01`, i))).flat())
const byCategory = computed(() => totalsBy(yearly.value))
const plans = computed(() => [...store.activeSavings.value].sort((a, b) => a.day - b.day))
const add = () => { store.sheet.value = { kind: 'saving' } }
</script>

<template>
  <div class="stats pair">
    <div class="key"><span>{{ Number(ym.slice(5)) }}월에 모은 돈</span><b>{{ won(sum(entries)) }}</b><p>쓴 돈과 예산에는 들어가지 않아요</p></div>
    <div><span>{{ year }}년에 모은 돈</span><b>{{ won(sum(yearly)) }}</b><p>넣은 금액만 더했어요</p></div>
  </div>
  <div class="g2">
    <section class="card">
      <div class="head"><h2>{{ Number(ym.slice(5)) }}월 내역</h2></div>
      <ul><EntryRow v-for="e in entries" :key="e.id" :entry="e" kind="saving" dated /></ul>
      <p v-if="!entries.length" class="empty">이 달에는 모은 돈이 없어요</p>
    </section>
    <div class="col">
      <section class="card">
        <div class="head"><h2>{{ year }}년에 넣은 돈</h2></div>
        <CategoryBar v-for="c in byCategory" :key="c.category" v-bind="c" kind="saving" :max="byCategory[0]!.amount" :total="sum(yearly)" />
        <p v-if="!byCategory.length" class="empty">적금이나 ISA에 넣은 돈을 적으면 여기에 보여요</p>
      </section>
      <section class="card">
        <div class="head"><h2>매달 자동으로 적기</h2><button class="link" @click="add">추가하기</button></div>
        <ul>
          <li v-for="r in plans" :key="r.id">
            <button class="row" @click="store.sheet.value = { kind: 'saving', auto: r }">
              <CategoryTile :category="r.category" kind="saving" /><span class="m"><b>{{ r.name }}</b><span>매달 {{ r.day }}일</span></span><span class="num">{{ won(r.amount) }}</span>
            </button>
          </li>
        </ul>
        <p v-if="!plans.length" class="sub" style="padding-bottom:10px">매달 넣는 돈은 한 번만 정하면 자동으로 적혀요</p>
      </section>
    </div>
  </div>
</template>
