<script setup lang="ts">
// 아이폰은 설치 버튼을 띄울 수 없어서 방법을 글로 알려준다. 이미 앱으로 열었거나 한 번 닫았으면 나오지 않는다.
const KEY = 'install-hint-closed'
const installed = matchMedia('(display-mode: standalone)').matches
const show = ref(isAppleMobile(navigator.userAgent, navigator.maxTouchPoints) && !installed && !localStorage.getItem(KEY))
function close() {
  localStorage.setItem(KEY, '1')
  show.value = false
}
</script>

<template>
  <div v-if="show" class="info hint">
    <p><b>아이폰에 앱처럼 추가하기</b><br>Safari의 공유 버튼에서 ‘홈 화면에 추가’를 눌러 주세요. 공유 버튼이 안 보이면 ⋯ 안에 있어요. 추가한 앱에서는 처음 한 번 다시 로그인해요.</p>
    <button class="link" @click="close">닫기</button>
  </div>
</template>
