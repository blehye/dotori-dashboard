<script setup lang="ts">
// 개수로 세는 종류(생필품 등)의 선반. 물건을 누르면 아래에서 개수를 바꾼다.
import type { StockItem } from '~/utils/types'

const props = defineProps<{ kind: string }>()
const store = useStore()
const stock = useStock()
const info = computed(() => kindOf(props.kind))
const all = computed(() => stock.items.value.filter(i => i.kind === props.kind))
const low = computed(() => all.value.filter(isLow))
const onlyLow = ref(false)
const picked = ref('')
const now = computed(() => all.value.find(i => i.id === picked.value))
// 살 때 된 것을 앞에 두되, 개수를 바꾸는 동안에는 물건이 자리를 옮기지 않는다.
const first = shallowRef(new Set<string>())
watch([() => stock.items.value, picked], () => { if (!now.value) first.value = new Set(low.value.map(i => i.id)) }, { immediate: true })
const rank = (i: StockItem) => first.value.has(i.id) ? 0 : 1
const items = computed(() => all.value.filter(i => !onlyLow.value || isLow(i) || i.id === picked.value).sort((a, b) => rank(a) - rank(b)))
const show = (v: boolean) => { onlyLow.value = v; picked.value = '' }
</script>

<template>
  <section class="shelf">
    <div class="head pc"><h2>{{ info.place }}</h2><button class="btn soft" @click="store.sheet.value = { kind: 'stock-add', stock: kind }"><AppIcon name="plus" />{{ info.label }} 등록</button></div>
    <div v-if="all.length" class="pills" role="group" aria-label="보여줄 물건">
      <button :aria-pressed="!onlyLow" @click="show(false)">전체 {{ all.length }}</button><button :aria-pressed="onlyLow" @click="show(true)">살 때 된 것 {{ low.length }}</button>
    </div>
    <ul class="board wall">
      <li v-for="i in items" :key="i.id">
        <button :aria-pressed="picked === i.id" @click="picked = picked === i.id ? '' : i.id">
          <span class="stand" :class="{ gone: !i.qty }"><ProductArt v-for="n in Math.max(1, Math.min(3, i.qty))" :key="n" :item="i" /><i v-if="isLow(i)" class="low">{{ i.qty ? '살 때 됐어요' : '다 썼어요' }}</i></span>
          <span class="name">{{ i.name }}</span><span class="qty">{{ i.qty }}개</span>
          <span v-if="expiry(i.expires, store.today.value).near" class="near">{{ expiry(i.expires, store.today.value).text }}</span>
        </button>
      </li>
    </ul>
    <p v-if="!items.length" class="none">{{ all.length ? '지금은 살 때 된 것이 없어요' : `집에 있는 ${info.label}을 등록하면 여기에 보여요` }}</p>
    <div v-if="now" class="pickbar">
      <b>{{ now.name }}</b><button class="link" @click="store.sheet.value = { kind: 'stock-item', item: now }">고치기</button>
      <button class="step" :disabled="!now.qty" :aria-label="`${now.name} 1개 빼기`" @click="stock.setQty(now, now.qty - 1)"><AppIcon name="minus" /></button>
      <b class="num" aria-live="polite">{{ now.qty }}개</b>
      <button class="step" :aria-label="`${now.name} 1개 더하기`" @click="stock.setQty(now, now.qty + 1)"><AppIcon name="plus" /></button>
    </div>
  </section>
</template>
