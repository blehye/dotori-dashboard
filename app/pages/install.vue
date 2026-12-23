<script setup lang="ts">
// 로그인하기 전에도, 링크만 받은 사람도 볼 수 있는 화면
definePageMeta({ layout: 'blank' })
const device = installDevice(navigator.userAgent, navigator.maxTouchPoints)
const kakao = isKakao(navigator.userAgent)
const tab = ref(device)
const guide = computed(() => INSTALL_GUIDES[tab.value])
const { ready, done, install, installed } = useInstall()
const router = useRouter()
const hasBack = !!router.options.history.state.back
const back = () => hasBack ? router.back() : navigateTo('/')
</script>

<template>
  <div class="guide">
    <div><button class="link" @click="back">{{ hasBack ? '돌아가기' : '도토리 대시보드 열기' }}</button><h1>앱처럼 설치하기</h1></div>
    <div v-if="kakao" class="warn" role="alert">
      <div><h2>Chrome이나 Safari로 열어주세요</h2><p>카카오톡 안에서는 설치할 수 없어요. {{ device === 'iphone' ? '아래쪽 공유 버튼을 누르고 Safari를 골라 주세요.' : '오른쪽 아래 ⋮ 버튼을 누르고 ‘다른 브라우저로 열기’를 골라 주세요.' }}</p></div>
    </div>
    <section class="card">
      <div class="seg" role="group" aria-label="기기">
        <button v-for="(g, key) in INSTALL_GUIDES" :key="key" :aria-pressed="tab === key" @click="tab = key">{{ g.label }}</button>
      </div>
      <p v-if="installed && tab === device" class="info">이미 앱으로 쓰고 있어요.</p>
      <p v-else-if="done && tab === device" class="info" role="status">설치했어요. 이제 도토리 아이콘으로 열어 주세요.</p>
      <button v-else-if="ready && tab === device" class="btn" @click="install"><AppIcon name="down" />바로 설치하기</button>
      <ol>
        <li v-for="(s, i) in guide.steps" :key="s.text" class="row"><b class="no">{{ i + 1 }}</b><span class="m">{{ s.text }}</span><span class="ic"><AppIcon :name="s.icon" /></span></li>
      </ol>
      <p class="sub">{{ guide.note }}</p>
    </section>
    <p v-if="!kakao" class="info"><b>카카오톡에서 열었나요?</b><br>설치가 안 될 수 있어요. Chrome이나 Safari로 열어주세요.</p>
  </div>
</template>
