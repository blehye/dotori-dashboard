<script setup lang="ts">
import type { Income } from '~/utils/types'

defineProps<{ income: Income }>()
const store = useStore()
</script>

<template>
  <li style="display:flex;align-items:center;gap:10px">
    <button class="row" @click="store.sheet.value = { kind: 'income', item: income }">
      <CategoryTile :category="income.category" kind="income" />
      <span class="m"><b>{{ income.name }}</b><span>{{ longDate(income.received_on) }}{{ income.pending ? ' 예정' : '' }}{{ income.withheld ? ', 3.3% 뗀 금액' : '' }}</span></span>
      <span class="num">{{ won(income.amount) }}</span>
    </button>
    <button v-if="income.pending" class="ok" @click="store.receiveIncome(income)">받았어요</button>
  </li>
</template>
