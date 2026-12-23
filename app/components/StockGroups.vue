<script setup lang="ts">
// 분류로 나누는 종류(화장품)의 목록. 컴퓨터에서는 분류와 목록을 함께, 휴대폰에서는 분류를 고른 뒤 목록을 보여준다.
import type { StockItem } from '~/utils/types'

const props = defineProps<{ kind: string, group: string | null }>()
const store = useStore()
const stock = useStock()
const info = computed(() => kindOf(props.kind))
const all = computed(() => stock.items.value.filter(i => i.kind === props.kind))
const shown = computed(() => props.group ?? Object.keys(info.value.groups!)[0]!)
const items = computed(() => all.value.filter(i => i.category === shown.value))
const soon = computed(() => all.value.filter(i => expiry(i.expires, store.today.value).near).sort((a, b) => a.expires!.localeCompare(b.expires!)))
const open = (item: StockItem) => { store.sheet.value = { kind: 'stock-item', item } }
</script>

<template>
  <section class="card">
    <div class="head pc"><h2>{{ info.label }}</h2><button class="link" @click="store.sheet.value = { kind: 'stock-add', stock: kind, group: shown }">추가하기</button></div>
    <StockTiles class="pc" :kind="kind" :selected="shown" />
    <div :class="group ? 'picked' : 'pc'">
      <div class="head pc"><h2>{{ ownText(all, kind, shown) }}</h2></div>
      <ul class="lines">
        <li v-for="i in items" :key="i.id">
          <button class="row" @click="open(i)"><span class="m"><b>{{ i.name }}</b><span :class="{ near: expiry(i.expires, store.today.value).near }">{{ expiry(i.expires, store.today.value).text }}</span></span><span v-if="i.fresh" class="chip">안 뜯음</span></button>
        </li>
      </ul>
      <p v-if="!items.length" class="none">집에 있는 것을 등록하면 여기에 보여요</p>
    </div>
    <div v-if="!group" class="phone">
      <div class="head"><h2>유통기한이 가까운 {{ info.label }}</h2></div>
      <ul class="lines">
        <li v-for="i in soon" :key="i.id">
          <button class="row" @click="open(i)"><span class="m"><b>{{ i.name }}</b><span>{{ groupLabel(kind, i.category) }}</span></span><b class="near">{{ expiry(i.expires, store.today.value).text }}</b></button>
        </li>
      </ul>
      <p v-if="!soon.length" class="none">두 달 안에 끝나는 것이 없어요</p>
    </div>
  </section>
</template>
