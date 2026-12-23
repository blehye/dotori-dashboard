<script setup lang="ts">
// 로그인과 승인 대기 화면의 바탕. 도토리가 칸 위로 고개를 내밀고, 비밀번호를 적는 동안에는 눈을 가린다.
defineProps<{ shy?: boolean }>()
</script>

<template>
  <div class="login">
    <svg class="land" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d="M0 190Q220 60 520 150T1040 130 1440 170V420H0z" fill="#c9e4fd" />
      <path d="M0 280Q300 150 640 250T1440 210V420H0z" fill="#a9d5fc" />
      <g v-for="[x, y, s] in [[250, 205, 1], [338, 214, .68], [1130, 234, .8], [1215, 222, 1.1]]" :key="x" :transform="`translate(${x} ${y})scale(${s})`">
        <path d="M0 8V-46" stroke="#7a4d2b" stroke-width="9" stroke-linecap="round" />
        <path d="M0-150C34-150 48-112 44-78 41-46 22-34 0-34S-41-46-44-78C-48-112-34-150 0-150z" fill="#5b9fe2" />
        <path d="M0-150C34-150 48-112 44-78 41-46 22-34 0-34 24-62 26-112 0-150z" fill="#4384c9" />
      </g>
      <path d="M0 360Q420 250 860 330T1440 310V420H0z" fill="#8cc4f7" />
    </svg>
    <svg v-for="n in 3" :key="n" :class="`cloud c${n}`" viewBox="0 -14 200 94" aria-hidden="true"><path d="M34 78a26 26 0 0 1-2-52 40 40 0 0 1 74-8 30 30 0 0 1 48 14 23 23 0 0 1 10 46z" fill="#fff" /></svg>
    <div class="peek" :class="{ shy }" aria-hidden="true">
      <svg class="mascot"><use href="#i-acorn" /></svg>
      <svg class="paws" viewBox="0 0 260 220"><g v-for="x in [80, 180]" :key="x"><ellipse :cx="x" cy="172" rx="18.5" ry="14.5" fill="#a8652f" /><ellipse :cx="x" cy="170" rx="17" ry="12.5" fill="#f0bd80" /></g></svg>
    </div>
    <slot />
  </div>
</template>
