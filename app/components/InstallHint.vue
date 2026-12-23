<script setup lang="ts">
// 아이폰은 설치 버튼을 띄울 수 없어서 안내 화면으로 이어준다. 이미 앱으로 열었거나 한 번 닫았으면 나오지 않는다.
const KEY = 'install-hint-closed'
const { installed } = useInstall()
const show = ref(isAppleMobile(navigator.userAgent, navigator.maxTouchPoints) && !installed && !localStorage.getItem(KEY))
function close() {
  localStorage.setItem(KEY, '1')
  show.value = false
}
</script>

<template>
  <div v-if="show" class="info hint">
    <p><b>아이폰에서도 앱처럼 쓸 수 있어요</b><br>홈 화면에 도토리 아이콘을 추가해 보세요.</p>
    <div class="acts"><NuxtLink class="link" to="/install">방법 보기</NuxtLink><button class="link" @click="close">닫기</button></div>
  </div>
</template>
