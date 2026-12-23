<script setup lang="ts">
import type { Entry } from '~/utils/types'

// 하루에 쓴 돈이 많을수록 칸이 진해지는 달력. 앞으로 낼 돈과 청약 마감일도 같이 보여준다.
const props = defineProps<{ ym: string, entries: Entry[], selected: string, payments: Record<string, string[]>, deadlines: Record<string, string[]> }>()
// pick 은 누른 날, move 는 방향키로 옮겨 간 날
const emit = defineEmits<{ pick: [date: string], move: [date: string] }>()
const cal = useTemplateRef<HTMLElement>('cal')
const focusDay = (date: string) => cal.value?.querySelector<HTMLElement>(`[data-date="${date}"]`)?.focus()
// 맥과 아이폰의 Safari 는 버튼을 눌러도 초점을 주지 않아서, 이어서 방향키를 쓸 수 있게 직접 옮긴다.
function pick(date: string) {
  focusDay(date)
  emit('pick', date)
}
function onKey(e: KeyboardEvent) {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !e.key.startsWith('Arrow')) return
  e.preventDefault()
  const to = arrowDay(props.selected, e.key)
  if (!to) return
  focusDay(to)
  emit('move', to)
}
const short = (names?: string[]) => !names?.length ? '' : names.length > 1 ? `${names[0]} 외 ${names.length - 1}` : names[0]!
const cells = computed(() => calendarDays(props.ym).map((date) => {
  const n = Number(date.slice(8))
  if (monthOf(date) !== props.ym) return { date, n, off: true as const }
  const amount = sum(props.entries.filter(e => e.date === date))
  const pay = short(props.payments[date]), home = short(props.deadlines[date])
  return {
    date, n, off: false as const, amount, pay, home,
    heat: amount > 0 ? `c${heatOf(amount)}` : '',
    label: [longDate(date), amount && spentWon(amount), pay && `결제 예정 ${pay}`, home && `청약 마감 ${home}`].filter(Boolean).join(', '),
  }
}))
const man = (n: number) => n < 1000 ? n.toLocaleString('ko-KR') : `${(Math.round(n / 1000) / 10).toLocaleString('ko-KR')}만`
</script>

<template>
  <div class="week" aria-hidden="true"><span v-for="w in WEEK" :key="w">{{ w }}</span></div>
  <div ref="cal" class="cal" @keydown="onKey">
    <template v-for="c in cells" :key="c.date">
      <span v-if="c.off" class="off" aria-hidden="true">{{ c.n }}</span>
      <button v-else :class="c.heat" :aria-label="c.label" :aria-pressed="selected === c.date" :data-date="c.date" :tabindex="selected === c.date ? 0 : -1" @click="pick(c.date)">
        <b>{{ c.n }}</b>
        <span v-if="c.amount" class="won">{{ spentWon(c.amount).slice(0, -1) }}</span>
        <span v-if="c.amount" class="man">{{ c.amount < 0 ? '+' : '' }}{{ man(Math.abs(c.amount)) }}</span>
        <span v-if="c.pay || c.home" class="marks"><i v-if="c.pay" class="pay">{{ c.pay }}</i><i v-if="c.home" class="due">{{ c.home }}</i></span>
      </button>
    </template>
  </div>
  <div class="legend">
    <span v-for="([, label], i) in HEAT" :key="label"><i :class="`c${i}`" />{{ label }}</span>
    <span><i class="pay" />결제 예정</span><span><i class="due" />청약 마감</span>
  </div>
</template>
