<script setup lang="ts">
definePageMeta({ layout: 'blank' })
const { client } = useBackend()
const { me, reset } = useMembers()
const busy = ref(false), note = ref('')
async function check() {
  if (busy.value) return
  busy.value = true
  await navigateTo('/') // 승인됐으면 홈으로, 아니면 이 화면으로 돌아온다.
  busy.value = false
  note.value = '아직 승인되지 않았어요'
}
const onVisible = () => { if (document.visibilityState === 'visible') check() }
onMounted(() => document.addEventListener('visibilitychange', onVisible))
onUnmounted(() => document.removeEventListener('visibilitychange', onVisible))
async function logout() {
  await client?.auth.signOut({ scope: 'local' })
  reset()
  await navigateTo('/login')
}
</script>

<template>
  <div class="login">
    <svg class="mascot" aria-hidden="true"><use href="#i-acorn" /></svg>
    <div class="card" style="text-align:center">
      <h1>{{ me?.status === 'rejected' ? '지금은 쓸 수 없어요' : '승인을 기다리고 있어요' }}</h1>
      <p>{{ me?.status === 'rejected' ? '궁금한 점은 관리자에게 물어봐 주세요.' : `관리자가 ${me?.username ?? '내 아이디'} 계정을 승인하면 바로 쓸 수 있어요.` }}</p>
      <p v-if="note" class="sub" role="status">{{ note }}</p>
      <button class="btn" :disabled="busy" @click="check">다시 확인하기</button>
      <button class="link" style="justify-content:center;margin:0" @click="logout">로그아웃</button>
    </div>
  </div>
</template>
