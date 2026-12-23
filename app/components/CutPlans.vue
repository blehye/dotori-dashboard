<script setup lang="ts">
import type { CutPlan } from '~/utils/cut'

// 가계부: 한 달에 줄일 수 있는 것 세 가지까지
const props = defineProps<{ plans: CutPlan[], next: boolean }>()
const total = computed(() => props.plans.reduce((t, p) => t + p.from - p.to, 0))
const max = computed(() => Math.max(...props.plans.map(p => p.from)))
</script>

<template>
  <section class="card cuts">
    <p class="sub">{{ next ? '다음 달' : '이번 달' }} 줄이는 방법</p>
    <h2>{{ ['한', '두', '세'][plans.length - 1] }} 가지만 바꾸면<br>한 달에 {{ won(total) }}을 아껴요</h2>
    <ul>
      <li v-for="p in plans" :key="p.category">
        <div class="row"><CategoryTile :category="p.category" /><span class="m"><b>{{ p.title }}</b><span>{{ p.times }}</span></span><span class="num">-{{ won(p.from - p.to) }}</span></div>
        <div class="was" :style="{ width: `${Math.max(8, p.from / max * 100)}%` }"><i :style="{ width: `${p.to / p.from * 100}%` }" /></div>
        <p class="sub">{{ won(p.from) }}에서 {{ won(p.to) }}으로</p>
      </li>
    </ul>
    <p class="sub foot">{{ next ? '' : '지난달 기록으로 계산했어요. ' }}식비, 주거, 교통처럼 꼭 필요한 돈은 뺐어요.</p>
  </section>
</template>
