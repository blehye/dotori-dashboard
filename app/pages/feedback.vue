<script setup lang="ts">
import type { FeedbackKind, FeedbackStatus } from '~/utils/types'

const store = useStore()
const { items, mine, isAdmin, needsSetup, loaded, error: loadError, lastScreen, load, send } = useFeedback()
const { legacy } = useMembers()
onMounted(load)

const tab = ref<'inbox' | 'send'>('inbox')
const inbox = computed(() => isAdmin.value && tab.value === 'inbox')
const status = ref<FeedbackStatus | 'all'>('all')
const count = (s: FeedbackStatus) => items.value.filter(f => f.status === s).length
const list = computed(() => inbox.value ? byStatus(items.value.filter(f => status.value === 'all' || f.status === status.value)) : mine.value)

const WHOLE = '앱 전체'
const screens = [...NAV.map(n => n.label), WHOLE]
const kind = ref<FeedbackKind>('bother'), body = ref(''), screen = ref(lastScreen.value || WHOLE)
const device = describeDevice(navigator.userAgent, navigator.maxTouchPoints, matchMedia('(display-mode: standalone)').matches, innerWidth, innerHeight)
const { busy, error, submit } = useSubmit()
const save = () => submit(async () => {
  if (!body.value.trim()) throw new FormError('내용을 적어 주세요')
  await send({ kind: kind.value, body: body.value.trim(), screen: screen.value, device })
  body.value = ''
})
</script>

<template>
  <div class="top">
    <div><NuxtLink class="link" to="/settings">설정으로 돌아가기</NuxtLink><h1>의견 보내기</h1></div>
    <div v-if="isAdmin" class="seg" role="group" aria-label="보기 방식">
      <button :aria-pressed="tab === 'inbox'" @click="tab = 'inbox'">들어온 의견</button><button :aria-pressed="tab === 'send'" @click="tab = 'send'">보내기</button>
    </div>
  </div>
  <p v-if="loadError" class="warn" role="alert"><span>{{ loadError }}</span><button class="btn soft" @click="load">다시 불러오기</button></p>
  <p v-if="needsSetup" class="warn"><span>{{ isAdmin || legacy ? '의견을 주고받으려면 데이터베이스 설정(SQL)을 한 번 더 실행해 주세요.' : '의견 보내기를 준비하고 있어요. 조금 뒤에 다시 들러 주세요.' }}</span></p>
  <template v-else>
    <section v-if="!inbox" class="card">
      <form class="send" novalidate @submit.prevent="save">
        <div class="pills" role="group" aria-label="종류">
          <button v-for="(label, key) in FEEDBACK_KINDS" :key="key" type="button" :aria-pressed="kind === key" @click="kind = key">{{ label }}</button>
        </div>
        <label class="fld">어느 화면 이야기인가요?<select v-model="screen"><option v-for="s in screens" :key="s">{{ s }}</option></select></label>
        <label class="fld">내용<textarea v-model="body" :maxlength="FEEDBACK_MAX" placeholder="편하게 적어 주세요" /></label>
        <p class="sub">보낸 의견은 나와 관리자만 봐요. 문제를 찾기 쉽도록 기기 정보({{ device }})도 함께 저장돼요.</p>
        <p v-if="error" class="err" role="alert">{{ error }}</p>
        <button class="btn" :disabled="busy">보내기</button>
      </form>
    </section>
    <section class="card">
      <h2 v-if="!inbox">내가 보낸 의견</h2>
      <div v-else class="pills" style="padding:8px 0" role="group" aria-label="상태">
        <button :aria-pressed="status === 'all'" @click="status = 'all'">전체</button>
        <button v-for="(label, key) in FEEDBACK_STATUS" :key="key" :aria-pressed="status === key" @click="status = key">{{ label }} {{ count(key) }}</button>
      </div>
      <ul class="says">
        <li v-for="f in list" :key="f.id">
          <div class="tags"><span class="chip" :class="{ hot: f.status === 'new' }">{{ FEEDBACK_STATUS[f.status] }}</span><span class="chip">{{ FEEDBACK_KINDS[f.kind] }}</span></div>
          <p class="body">{{ f.body }}</p>
          <p class="sub"><template v-if="inbox">{{ f.username }}, </template>{{ longDate(toIso(new Date(f.created_at))) }}, {{ f.screen }}<template v-if="inbox"><br>{{ f.device }}</template></p>
          <div v-if="f.reply" class="info"><b>답변</b><p class="body">{{ f.reply }}</p></div>
          <button v-if="inbox" class="btn soft" @click="store.sheet.value = { kind: 'feedback', item: f }">{{ f.reply ? '답변 고치기' : '답하기' }}</button>
        </li>
      </ul>
      <p v-if="!list.length" class="empty">{{ !loaded ? '불러오는 중이에요' : inbox ? '아직 들어온 의견이 없어요' : '아직 보낸 의견이 없어요' }}</p>
    </section>
  </template>
</template>
