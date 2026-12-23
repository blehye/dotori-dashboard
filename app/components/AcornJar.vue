<script setup lang="ts">
// 안 사고 모은 돈을 도토리로 담은 유리병
defineProps<{ count: number }>()
const TURN = [-14, 8, -4, 15, -9]
// 아래 줄부터 5개, 4개씩 번갈아 쌓는다.
const SPOTS = [5, 4, 5, 4].flatMap((n, row) => Array.from({ length: n }, (_, i) => `translate(${110 - (n - 1) * 17 + i * 34} ${172 - row * 29 + (i % 2) * 2}) rotate(${TURN[i]}) scale(.175) translate(-130 -110)`))
</script>

<template>
  <svg class="jar" viewBox="0 0 220 210" role="img" :aria-label="count ? `도토리 ${Math.min(count, SPOTS.length)}개가 담긴 유리병` : '비어 있는 유리병'">
    <ellipse cx="110" cy="202" rx="84" ry="7" fill="#17223d22" /><path d="M42 44h136q18 14 18 40v92q0 24-24 24H48q-24 0-24-24V84q0-26 18-40z" fill="#ffffffb0" />
    <g v-for="t in SPOTS.slice(0, count)" :key="t" :transform="t">
      <path d="M62 92q-4 62 42 98 14 11 26 18 12-7 26-18 46-36 42-98z" fill="#e0a05c" /><path d="M198 92q4 62-42 98-14 11-26 18-5-3-10-7 54-34 52-109z" fill="#c98445" />
      <path d="M126 38q-2-20 12-30" fill="none" stroke="#7a4d2b" stroke-width="13" stroke-linecap="round" /><path d="M46 92q-4-58 84-60 88 2 84 60 0 14-16 14H62q-16 0-16-14z" fill="#9a6238" /><path d="M150 34q66 8 64 58 0 14-16 14h-34q26-32-14-72z" fill="#7f4e2b" />
    </g>
    <path d="M42 44h136q18 14 18 40v92q0 24-24 24H48q-24 0-24-24V84q0-26 18-40z" fill="none" stroke="#fff" stroke-width="5" /><path d="M40 78v88" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" />
    <path d="M38 20h144q8 0 8 8v10q0 8-8 8H38q-8 0-8-8V28q0-8 8-8z" fill="#c98f5a" /><path d="M34 34h152" stroke="#a8713f" stroke-width="3" fill="none" />
  </svg>
</template>
