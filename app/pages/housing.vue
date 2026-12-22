<script setup lang="ts">
const SITES = [
  ['청년안심주택', '서울시 청년안심주택 모집공고', 'https://soco.seoul.go.kr/youth/main/main.do'],
  ['서울주거포털', '청년월세지원 등 주거비 지원', 'https://housing.seoul.go.kr'],
  ['LH청약플러스', 'LH 행복주택, 매입임대', 'https://apply.lh.or.kr'],
  ['SH 인터넷청약시스템', 'SH 행복주택, 매입임대, 장기안심주택', 'https://www.i-sh.co.kr/app/index.do'],
  ['마이홈포털', '전국 공공임대 공고', 'https://www.myhome.go.kr'],
  ['청약홈', '아파트 청약', 'https://www.applyhome.co.kr'],
] as const
</script>

<template>
  <div class="top"><div><h1>청약</h1><p class="sub">공고를 자동으로 모아 보여주는 기능은 준비 중이에요</p></div></div>
  <section class="card">
    <div class="head"><h2>공식 사이트 바로가기</h2></div>
    <div class="sites"><a v-for="[name, about, url] in SITES" :key="url" :href="url" target="_blank" rel="noopener">{{ name }}<span>{{ about }}</span></a></div>
  </section>
</template>
