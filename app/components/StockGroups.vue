<script setup lang="ts">
// 분류로 나누는 종류(화장품)를 서랍으로 보여준다. 컴퓨터에서는 서랍과 고른 서랍 안을 함께, 휴대폰에서는 서랍을 누르면 안을 보여준다.
import type { StockItem } from '~/utils/types'

const props = defineProps<{ kind: string, group: string | null }>()
const store = useStore()
const stock = useStock()
const info = computed(() => kindOf(props.kind))
const sort = ref<'color' | 'date'>('color')
const near = (i: StockItem) => expiry(i.expires, store.today.value).near
/** 좁은 칸이라 연도를 뺀다. 두 달 안의 것만 보여주므로 헷갈리지 않는다. */
const short = (i: StockItem) => expiry(i.expires, store.today.value).text.replace(/^\d+년 |^유통기한 /, '')
const drawers = computed(() => Object.entries(info.value.groups!).map(([key, g]) => {
  const items = stock.items.value.filter(i => i.kind === props.kind && i.category === key)
  const soon = items.filter(near).length
  // 같은 색끼리 모아 두어야 겹치는 색이 눈에 띈다.
  return { key, label: g.label, items: hasColors(key) ? byFamily(items).flatMap(f => f.items) : items, note: topFamily(items) || (soon ? `유통기한 가까운 것 ${soon}개` : '') }
}))
const shown = computed(() => drawers.value.find(d => d.key === props.group) ?? drawers.value.find(d => d.items.length) ?? drawers.value[0]!)
const colored = computed(() => hasColors(shown.value.key))
const groups = computed(() => {
  const { items } = shown.value
  if (colored.value && sort.value === 'color') return byFamily(items).map(f => ({ ...f, label: `${f.label} ${f.items.length}개` }))
  if (!items.length) return []
  // 유통기한을 적지 않은 것은 맨 뒤에 둔다.
  return [{ key: 'date', label: '', items: [...items].sort((a, b) => (a.expires ?? '9').localeCompare(b.expires ?? '9')) }]
})
</script>

<template>
  <section class="vanity">
    <div class="drawers" :class="{ pc: group }">
      <div class="head pc"><h2>{{ info.place }}</h2></div>
      <NuxtLink v-for="d in drawers" :key="d.key" class="drawer" :to="{ path: '/stock', query: { t: kind, g: d.key } }" :replace="!!group" :aria-current="shown.key === d.key ? 'true' : undefined">
        <span class="t"><b>{{ d.label }}</b><span>{{ d.items.length }}개</span><span class="note">{{ d.note }}</span></span>
        <span class="in" :class="d.key"><ProductArt v-for="i in d.items" :key="i.id" :item="i" /><span v-if="!d.items.length" class="sub">아직 비어 있어요</span></span>
      </NuxtLink>
    </div>
    <div class="opened" :class="{ pc: !group }">
      <div class="head">
        <div><h2>{{ shown.label }} {{ shown.items.length }}개</h2><p class="sub">{{ shown.note }}</p></div>
        <div v-if="colored && shown.items.length" class="sorts" role="group" aria-label="보는 순서"><button :aria-pressed="sort === 'color'" @click="sort = 'color'">색깔별</button><button :aria-pressed="sort === 'date'" @click="sort = 'date'">유통기한순</button></div>
        <button class="btn soft pc" @click="store.sheet.value = { kind: 'stock-add', stock: kind, group: shown.key }"><AppIcon name="plus" />{{ shown.label }} 등록</button>
      </div>
      <div v-for="g in groups" :key="g.key" class="tray">
        <h3 v-if="g.label">{{ g.label }}</h3>
        <ul class="board" :class="shown.key">
          <li v-for="i in g.items" :key="i.id">
            <button @click="store.sheet.value = { kind: 'stock-item', item: i }">
              <span class="stand"><ProductArt :item="i" /></span><span class="name">{{ i.name }}</span>
              <span v-if="near(i)" class="near">{{ short(i) }}</span><span v-if="i.fresh" class="new">안 뜯음</span>
            </button>
          </li>
        </ul>
      </div>
      <p v-if="!shown.items.length" class="tray sub">집에 있는 것을 등록하면 여기에 보여요</p>
    </div>
  </section>
</template>
