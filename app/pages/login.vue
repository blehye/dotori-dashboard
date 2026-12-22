<script setup lang="ts">
definePageMeta({ layout: 'blank' })
const { client } = useBackend()
const email = ref(''), password = ref(''), busy = ref(false), error = ref('')
async function login() {
  if (!client || busy.value) return
  busy.value = true
  error.value = ''
  const { error: e } = await client.auth.signInWithPassword({ email: email.value.trim(), password: password.value })
  busy.value = false
  if (!e) return navigateTo('/')
  error.value = /invalid login/i.test(e.message)
    ? '이메일이나 비밀번호가 맞지 않아요'
    : /confirm/i.test(e.message) ? '이메일 확인이 끝나지 않은 계정이에요' : errorText(e)
}
</script>

<template>
  <div class="login">
    <svg class="pig" aria-hidden="true"><use href="#i-acorn" /></svg>
    <form class="card" @submit.prevent="login">
      <h1>도토리 대시보드</h1>
      <label class="fld">이메일<input v-model="email" type="email" name="email" autocomplete="username" required></label>
      <label class="fld">비밀번호<input v-model="password" type="password" name="password" autocomplete="current-password" required></label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">{{ busy ? '로그인하는 중' : '로그인' }}</button>
    </form>
  </div>
</template>
