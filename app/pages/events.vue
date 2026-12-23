<script setup lang="ts">
// 이벤트 내용은 가져오지 않고 사이트로 가는 링크만 둔다.
const SITES = [
  { name: '이벤트 코리아', about: '가입하지 않아도 목록을 볼 수 있어요', bg: '#a9d5fc', main: ['오늘 마감 이벤트 보기', 'https://events.kr/?filter=today_deadline'],
    more: [['마감 임박', 'https://events.kr/?filter=deadline_soon'], ['인기', 'https://events.kr/?filter=popular'], ['당첨 발표', 'https://events.kr/?filter=announcement']] },
  { name: '슈퍼투데이', about: '새 이벤트가 많이 올라와요. 광고가 있어요', bg: '#ffd6a3', main: ['마감 임박 이벤트 보기', 'https://www.suto.co.kr/cpevent?calOpt=end'],
    more: [['전체 이벤트', 'https://www.suto.co.kr/cpevent?isActive=1']] },
  { name: '이벤트픽', about: '정부와 기업의 공식 이벤트만 모아요', bg: '#d6eafd', main: ['진행 중인 이벤트 보기', 'https://event-pick.pages.dev/#list'],
    more: [['내 응모함 (가입 필요)', 'https://event-pick.pages.dev/mybox']] },
] as const
</script>

<template>
  <div class="top"><div><h1>이벤트</h1><p class="sub">버튼을 누르면 이벤트 사이트가 새 창으로 열려요</p></div></div>
  <div class="homes">
    <section v-for="(s, i) in SITES" :key="s.name" class="card ev">
      <div class="evpic" :style="{ background: s.bg }">
        <svg viewBox="0 0 320 120" aria-hidden="true">
          <template v-if="i === 0">
            <rect x="170" y="52" width="74" height="60" rx="6" fill="#fff" /><rect x="162" y="40" width="90" height="20" rx="5" fill="#1f2f55" /><rect x="200" y="40" width="14" height="72" fill="#ffd6a3" /><path d="M207 40c-8-26-36-24-30-8 3 8 16 9 30 8zM207 40c8-26 36-24 30-8-3 8-16 9-30 8z" fill="none" stroke="#ffd6a3" stroke-width="7" stroke-linejoin="round" />
            <use href="#i-acorn" x="66" y="26" width="104" height="88" />
          </template>
          <template v-else-if="i === 1">
            <g transform="rotate(-9 200 74)"><rect x="150" y="50" width="100" height="48" rx="7" fill="#fff" /><path d="M222 52v44" stroke="#ffd6a3" stroke-width="4" stroke-dasharray="6 6" /><path d="M164 66h42M164 80h28" stroke="#1f2f55" stroke-width="6" stroke-linecap="round" /></g>
            <g transform="rotate(7 220 60)"><rect x="180" y="22" width="84" height="38" rx="7" fill="#1f2f55" /><path d="M194 41h32" stroke="#fff" stroke-width="6" stroke-linecap="round" /><path d="M242 24v34" stroke="#ffd6a3" stroke-width="4" stroke-dasharray="5 6" /></g>
            <use href="#i-acorn" x="56" y="26" width="104" height="88" />
          </template>
          <template v-else>
            <rect x="176" y="22" width="76" height="92" rx="8" fill="#1f2f55" /><rect x="183" y="31" width="62" height="76" rx="4" fill="#fff" /><rect x="198" y="15" width="32" height="15" rx="5" fill="#ffd6a3" />
            <path d="m191 50 4 4 8-9M191 70l4 4 8-9M191 90l4 4 8-9" fill="none" stroke="#c98445" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" /><path d="M212 50h24M212 70h24M212 90h16" stroke="#1f2f55" stroke-width="5" stroke-linecap="round" />
            <use href="#i-acorn" x="66" y="26" width="104" height="88" />
          </template>
        </svg>
      </div>
      <div class="evb">
        <div><h2>{{ s.name }}</h2><p class="sub">{{ s.about }}</p></div>
        <a class="btn" :href="s.main[1]" target="_blank" rel="noopener">{{ s.main[0] }}<AppIcon name="link" /></a>
        <div class="evmore"><a v-for="[t, u] in s.more" :key="u" class="btn soft" :href="u" target="_blank" rel="noopener">{{ t }}</a></div>
      </div>
    </section>
  </div>
</template>
