<script setup lang="ts">
import type { HomeTip } from '~/utils/cut'

// 홈: 이번 달에 할 일 한 가지
const props = defineProps<{ tip: HomeTip }>()
const save = computed(() => props.tip.save)
</script>

<template>
  <section class="card cut">
    <div class="say">
      <p class="sub">이번 달 줄이는 방법</p>
      <h2>{{ tip.title }}</h2>
      <p class="why">{{ tip.why[0] }}<b>{{ tip.why[1] }}</b>{{ tip.why[2] }}</p>
      <p class="how">{{ tip.how }}</p>
    </div>
    <div v-if="save" class="saved">
      <div v-if="save.from <= 3" class="dots" role="img" :aria-label="`${save.from}번을 ${save.to}번으로`">
        <span v-for="n in save.from" :key="n" :class="{ on: n <= save.to }"><AppIcon :name="categoryOf(save.category).icon" /></span>
      </div>
      <b v-else>{{ save.from }}번 → {{ save.to }}번</b>
      <p><span>{{ save.from - save.to }}번 줄이면</span><b>{{ won(save.amount) }} 절약</b></p>
    </div>
  </section>
</template>
