<script setup lang="ts">
import type { Entry } from '~/utils/types'

// 하루에 쓴 돈을 막대로 보여준다. 홈과 가계부에서 같이 쓴다.
const props = defineProps<{ ym: string, entries: Entry[], selected: string }>()
defineEmits<{ pick: [date: string] }>()
const store = useStore()
const days = computed(() => lastDay(props.ym))
const daily = computed(() => Array.from({ length: days.value }, (_, i) => {
  const date = dayInMonth(props.ym, i + 1)
  return { date, n: i + 1, amount: sum(props.entries.filter(e => e.date === date)) }
}))
// 눈금은 1, 2, 5 단위로 떨어지게 잡는다.
const step = computed(() => {
  const raw = Math.max(...daily.value.map(d => d.amount), 10000) / 3, p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 5, 10].map(k => k * p).find(s => s >= raw)!
})
const max = computed(() => Math.max(1, Math.ceil(Math.max(...daily.value.map(d => d.amount), 1) / step.value)) * step.value)
const lines = computed(() => Array.from({ length: Math.round(max.value / step.value) }, (_, i) => (i + 1) * step.value))
const axis = (v: number) => v >= 10000 ? `${v / 10000}만` : `${v / 1000}천`
const marks = computed(() => [1, 8, 15, 22, days.value])
const center = (n: number) => (n - 0.5) / days.value * 100
const hover = ref(0)
</script>

<template>
  <div class="plot" @pointerleave="hover = 0">
    <template v-for="v in lines" :key="v"><hr :style="{ bottom: `${v / max * 100}%` }"><span class="tick" :style="{ bottom: `${v / max * 100}%` }">{{ axis(v) }}</span></template>
    <div class="bars">
      <button
        v-for="d in daily" :key="d.n" :aria-label="`${d.n}일 ${spentWon(d.amount)}`" :aria-pressed="selected === d.date" :disabled="d.date > store.today.value"
        @click="$emit('pick', d.date)" @pointerenter="hover = d.n" @focus="hover = d.n" @blur="hover = 0"
      ><i :style="{ height: `${Math.max(0, d.amount) / max * 100}%` }" /></button>
    </div>
    <span v-if="hover && daily[hover - 1]" class="tip" :style="{ left: `${Math.min(88, Math.max(8, center(hover)))}%` }">{{ hover }}일 {{ spentWon(daily[hover - 1]!.amount) }}</span>
  </div>
  <div class="xs"><span v-for="n in marks" :key="n" :style="{ left: `${center(n)}%` }">{{ n }}일</span></div>
</template>
