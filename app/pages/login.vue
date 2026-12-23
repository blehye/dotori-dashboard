<script setup lang="ts">
definePageMeta({ layout: 'blank' })
const { client } = useBackend()
const { installed } = useInstall()
const joining = ref(false)
const id = ref(''), password = ref(''), again = ref(''), busy = ref(false), error = ref(''), hiding = ref(false)

async function login() {
  const { error: e } = await client!.auth.signInWithPassword({ email: toLoginEmail(id.value), password: password.value })
  if (e) throw new FormError(/invalid login/i.test(e.message) ? '아이디나 비밀번호가 맞지 않아요' : /confirm/i.test(e.message) ? '아직 확인이 끝나지 않은 계정이에요' : errorText(e))
}
async function join() {
  const name = cleanUsername(id.value), problem = usernameProblem(name)
  if (problem) throw new FormError(problem)
  if (password.value.length < 6) throw new FormError('비밀번호는 6자 이상으로 정해 주세요')
  if (password.value !== again.value) throw new FormError('비밀번호가 서로 달라요')
  // 이메일 확인이 켜져 있으면 가입이 끝나지 않는 계정이 생기므로 먼저 확인한다.
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public
  const s = await $fetch<{ disable_signup: boolean, mailer_autoconfirm: boolean }>(`${supabaseUrl}/auth/v1/settings`, { headers: { apikey: supabaseKey } })
  if (s.disable_signup || !s.mailer_autoconfirm) throw new FormError('지금은 가입을 받지 않아요. 관리자에게 물어봐 주세요')
  const { error: e } = await client!.auth.signUp({ email: toLoginEmail(name), password: password.value })
  if (e) {
    throw new FormError(/already/i.test(e.message) ? '이미 있는 아이디예요. 다른 아이디로 정해 주세요'
      : /database error|not allowed|disabled/i.test(e.message) ? '지금은 가입을 받지 않아요. 관리자에게 물어봐 주세요'
        : /password/i.test(e.message) ? '더 어려운 비밀번호로 정해 주세요' : errorText(e))
  }
}
async function submit() {
  if (!client || busy.value) return
  busy.value = true
  error.value = ''
  try {
    await (joining.value ? join() : login())
    await navigateTo('/')
  }
  catch (e) { error.value = e instanceof FormError ? e.message : errorText(e) }
  finally { busy.value = false }
}
function change() {
  joining.value = !joining.value
  error.value = password.value = again.value = ''
}
</script>

<template>
  <LoginScene :shy="hiding">
    <form class="card" novalidate @submit.prevent="submit">
      <h1>{{ joining ? '가입하기' : '도토리 대시보드' }}</h1>
      <label class="fld">아이디<input v-model="id" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" :placeholder="joining ? '영문, 숫자 5자 이상' : ''"></label>
      <label class="fld">비밀번호<input v-model="password" type="password" name="password" :autocomplete="joining ? 'new-password' : 'current-password'" :placeholder="joining ? '6자 이상' : ''" @focus="hiding = true" @blur="hiding = false"></label>
      <label v-if="joining" class="fld">비밀번호 한 번 더<input v-model="again" type="password" name="again" autocomplete="new-password" @focus="hiding = true" @blur="hiding = false"></label>
      <p v-if="joining" class="sub">가입한 뒤 관리자가 승인하면 쓸 수 있어요.</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <button class="btn" :disabled="busy">{{ busy ? '잠시만요' : joining ? '가입하기' : '로그인' }}</button>
      <button type="button" class="link" style="justify-content:center;margin:0" @click="change">{{ joining ? '이미 아이디가 있어요' : '처음이에요, 가입할래요' }}</button>
    </form>
    <NuxtLink v-if="!installed" class="link" style="justify-content:center;justify-self:center" to="/install">앱처럼 설치하기</NuxtLink>
  </LoginScene>
</template>
