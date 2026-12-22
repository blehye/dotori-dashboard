<script setup lang="ts">
import type { Entry } from '~/utils/types'

// 하루에 쓴 돈이 많을수록 칸이 진해지는 달력. 앞으로 낼 돈과 청약 마감일도 같이 보여준다.
const props = defineProps<{ ym: string, entries: Entry[], selected: string, payments: Record<string, string[]>, deadlines: Record<string, string[]> }>()
defineEmits<{ pick: [date: string] }>()
const HEAT = [[15000, '1만 5천원 미만'], [30000, '3만원 미만'], [Infinity, '3만원 이상']] as const
const short = (names?: string[]) => !names?.length ? '' : names.length > 1 ? `${names[0]} 외 ${names.length - 1}` : names[0]!
const cells = computed(() => calendarDays(props.ym).map((date) => {
  const n = Number(date.slice(8))
  if (monthOf(date) !== props.ym) return { date, n, off: true as const }
  const amount = sum(props.entries.filter(e => e.date === date))
  const pay = short(props.payments[date]), home = short(props.deadlines[date])
  return {
    date, n, off: false as const, amount, pay, home,
    heat: amount ? `h${HEAT.findIndex(([under]) => amount < under)}` : '',
    label: [longDate(date), amount && won(amount), pay && `결제 예정 ${pay}`, home && `청약 마감 ${home}`].filter(Boolean).join(', '),
  }
}))
const man = (n: number) => n < 1000 ? n.toLocaleString('ko-KR') : `${(Math.round(n / 1000) / 10).toLocaleString('ko-KR')}만`
</script>

<template>
  <div class="week" aria-hidden="true"><span v-for="w in WEEK" :key="w">{{ w }}</span></div>
  <div class="cal">
    <template v-for="c in cells" :key="c.date">
      <span v-if="c.off" class="off" aria-hidden="true">{{ c.n }}</span>
      <button v-else :class="c.heat" :aria-label="c.label" :aria-pressed="selected === c.date" @click="$emit('pick', c.date)">
        <b>{{ c.n }}</b>
        <span v-if="c.amount" class="won">{{ c.amount.toLocaleString('ko-KR') }}</span>
        <span v-if="c.amount" class="man">{{ man(c.amount) }}</span>
        <span v-if="c.pay || c.home" class="marks"><i v-if="c.pay" class="pay">{{ c.pay }}</i><i v-if="c.home" class="due">{{ c.home }}</i></span>
      </button>
    </template>
  </div>
  <div class="legend">
    <span v-for="([, label], i) in HEAT" :key="label"><i :class="`h${i}`" />{{ label }}</span>
    <span><i class="pay" />결제 예정</span><span><i class="due" />청약 마감</span>
  </div>
</template>
