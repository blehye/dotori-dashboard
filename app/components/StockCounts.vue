<script setup lang="ts">
// 개수로 세는 종류(생필품 등)의 목록
const props = defineProps<{ kind: string }>()
const store = useStore()
const stock = useStock()
const info = computed(() => kindOf(props.kind))
const items = computed(() => stock.items.value.filter(i => i.kind === props.kind))
</script>

<template>
  <section class="card">
    <div class="head"><h2>{{ info.label }}</h2><button class="link pc" @click="store.sheet.value = { kind: 'stock-add', stock: kind }">추가하기</button></div>
    <ul class="lines">
      <li v-for="i in items" :key="i.id" class="count">
        <button class="row" :aria-label="`${i.name} 고치기`" @click="store.sheet.value = { kind: 'stock-item', item: i }">
          <span class="m"><b>{{ i.name }}</b><span v-if="i.expires">{{ expiry(i.expires, store.today.value).text }}</span><i v-if="info.restock && i.qty <= 1" class="low">{{ i.qty ? '살 때 됐어요' : '다 썼어요' }}</i></span>
        </button>
        <button class="step" :disabled="!i.qty" :aria-label="`${i.name} 1개 빼기`" @click="stock.setQty(i, i.qty - 1)"><AppIcon name="minus" /></button>
        <b class="num" aria-live="polite">{{ i.qty }}개</b>
        <button class="step" :aria-label="`${i.name} 1개 더하기`" @click="stock.setQty(i, i.qty + 1)"><AppIcon name="plus" /></button>
      </li>
    </ul>
    <p v-if="!items.length" class="none">집에 있는 {{ info.label }}을 등록하면 여기에 보여요</p>
  </section>
</template>
