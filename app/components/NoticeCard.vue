<script setup lang="ts">
import type { Notice } from '#shared/notices'

const props = defineProps<{ notice: Notice }>()
const store = useStore()
const { savedKeys, toggle, isPast, kmOf } = useHousing()
const n = computed(() => props.notice)
const COLORS: Record<string, string> = { 서울: '#9fd0ff', 경기: '#bfeedd', 인천: '#ffe48f', 전국: '#ffc4cf' }
const shape = computed(() => [...n.value.key].reduce((t, c) => (t * 31 + c.charCodeAt(0)) % 997, 7))
const blocks = computed(() => [[96, 50, shape.value % 3 * 8], [150, 38, 18 - shape.value % 3 * 6], [192, 46, 6 + shape.value % 2 * 14]] as [number, number, number][])
const status = computed(() => {
  const today = store.today.value, { opens, closes } = n.value
  if (isPast(n.value)) return { text: '마감', hot: false }
  if (opens && opens > today) return { text: `${daysBetween(today, opens)}일 뒤 접수 시작`, hot: false }
  if (!closes) return { text: '마감일은 원문에서 확인', hot: false }
  const d = daysBetween(today, closes)
  return { text: d ? `마감 D-${d}` : '오늘 마감', hot: d <= 3 }
})
const day = (iso: string) => `${Number(iso.slice(5, 7))}.${Number(iso.slice(8))}`
const period = computed(() => {
  const { opens, closes } = n.value
  if (opens && closes) return `${day(opens)} ~ ${day(closes)}`
  return closes ? `${day(closes)}까지` : null
})
const km = computed(() => kmOf(n.value))
</script>

<template>
  <article class="card home" :class="{ past: isPast(n) }">
    <div class="pic" :style="{ '--c': COLORS[n.region] ?? '#eef5ff' }">
      <svg viewBox="0 0 320 104" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <circle :cx="shape % 2 ? 232 : 196" cy="34" r="15" fill="#fff" opacity=".7" />
        <path d="M0 104V84q80-22 160-6t160-4v30z" fill="#fff" opacity=".45" />
        <template v-for="([x, w, y], i) in blocks" :key="x">
          <rect :x="x" :y="30 + y" :width="w" height="80" rx="5" :fill="i === 1 ? '#fff' : '#1f2b47'" :opacity="i === 1 ? 1 : .78" />
          <rect v-for="k in 6" :key="k" :x="x + w / 2 - 11 + (k % 2) * 14" :y="40 + y + Math.floor((k - 1) / 2) * 17" width="8" height="9" rx="2" :fill="i === 1 ? '#1f2b47' : '#ffe48f'" />
        </template>
      </svg>
      <span class="chip" :class="{ hot: status.hot }">{{ status.text }}</span>
      <button class="like" :aria-pressed="savedKeys.has(n.key)" :aria-label="`${n.title} 관심 공고`" @click="toggle(n)"><AppIcon name="heart" /></button>
    </div>
    <div class="b">
      <div class="tags"><span class="chip">{{ n.region }}</span><span v-if="n.type !== '기타'" class="chip">{{ n.type }}</span><span class="chip">{{ n.agency }}</span></div>
      <h3>{{ n.title }}</h3>
      <dl class="f">
        <template v-if="period"><dt>접수</dt><dd>{{ period }}</dd></template>
        <template v-if="n.areas.length"><dt>지역</dt><dd>{{ n.areas.slice(0, 3).join(', ') }}{{ n.areas.length > 3 ? ` 외 ${n.areas.length - 3}곳` : '' }}</dd></template>
        <template v-if="n.deposit"><dt>보증금</dt><dd>{{ manwon(n.deposit) }}부터</dd></template>
        <template v-if="n.rent"><dt>월세</dt><dd>{{ manwon(n.rent) }}부터</dd></template>
        <template v-if="km !== null"><dt>직장에서</dt><dd>직선 약 {{ Math.max(1, km) }}km</dd></template>
        <template v-if="!period && n.posted"><dt>공고일</dt><dd>{{ day(n.posted) }}</dd></template>
      </dl>
      <a class="btn soft" :href="n.url" target="_blank" rel="noopener noreferrer">공고 원문 보기</a>
    </div>
  </article>
</template>
