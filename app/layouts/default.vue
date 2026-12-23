<script setup lang="ts">
const store = useStore()
const { client, demo } = useBackend()
const route = useRoute()
const onIncome = computed(() => route.path === '/income')
const addLabel = computed(() => onIncome.value ? '부수입 입력' : '지출 입력')
const canAdd = computed(() => ['/', '/ledger', '/income'].includes(route.path))
// 폰 상태 표시줄 색. 홈은 맨 위 하늘색 칸과 이어지게 한다.
useHead({ meta: [{ name: 'theme-color', content: () => route.path === '/' ? '#a9d5fc' : '#f5f9fd' }] })
const add = () => { store.sheet.value = { kind: onIncome.value ? 'income' : 'expense' } }
const current = (to: string) => route.path === to || (to === '/settings' && route.path === '/feedback') ? 'page' : undefined
const feedback = useFeedback()
const badge = (to: string) => to === '/settings' ? feedback.fresh.value : 0
// 의견을 보낼 때 '어느 화면' 칸을 방금 보던 화면으로 채운다.
watch(() => route.path, (path) => {
  const seen = NAV.find(n => n.to === path && path !== '/settings')
  if (seen) feedback.lastScreen.value = seen.label
}, { immediate: true })

const onVisible = () => { if (document.visibilityState === 'visible' && !store.sheet.value) { store.refresh(); feedback.check() } }
const sub = client?.auth.onAuthStateChange((event) => {
  if (event === 'SIGNED_OUT') { store.reset(); navigateTo('/login') }
})
onMounted(() => { store.start(); useMembers().load().catch(() => {}); feedback.check(); document.addEventListener('visibilitychange', onVisible) })
onUnmounted(() => { sub?.data.subscription.unsubscribe(); document.removeEventListener('visibilitychange', onVisible) })
</script>

<template>
  <aside id="side">
    <div class="logo"><svg aria-hidden="true"><use href="#i-acorn" /></svg>도토리 대시보드</div>
    <nav aria-label="메뉴" style="display:grid;gap:2px">
      <NuxtLink v-for="n in NAV" :key="n.to" :to="n.to" :aria-current="current(n.to)"><AppIcon :name="n.icon" /><span>{{ n.label }}</span><b v-if="badge(n.to)" class="badge" :aria-label="`새 의견 ${badge(n.to)}개`">{{ badge(n.to) }}</b></NuxtLink>
    </nav>
    <p v-if="demo" class="note">예시 데이터로 둘러보는 중이에요. 입력한 내용은 이 브라우저에만 남아요.</p>
  </aside>
  <main :class="{ adding: canAdd }">
    <div class="wrap">
      <p v-if="store.loadError.value" class="warn" role="alert">
        <span>{{ store.loadError.value }}</span><button class="btn soft" @click="store.refresh()">다시 불러오기</button>
      </p>
      <slot v-if="store.ready.value" />
      <p v-else-if="!store.loadError.value" class="empty">불러오는 중이에요</p>
    </div>
  </main>
  <div v-if="canAdd" id="addbar"><button class="btn" @click="add"><AppIcon name="plus" />{{ addLabel }}</button></div>
  <nav id="tabs" aria-label="메뉴">
    <NuxtLink v-for="n in NAV" :key="n.to" :to="n.to" :aria-current="current(n.to)"><AppIcon :name="n.icon" /><span>{{ n.label }}</span><b v-if="badge(n.to)" class="badge" :aria-label="`새 의견 ${badge(n.to)}개`">{{ badge(n.to) }}</b></NuxtLink>
  </nav>

  <template v-if="store.sheet.value">
    <ExpenseSheet v-if="store.sheet.value.kind === 'expense'" :item="store.sheet.value.item" />
    <RecurringSheet v-else-if="store.sheet.value.kind === 'recurring'" :item="store.sheet.value.item" />
    <IncomeSheet v-else-if="store.sheet.value.kind === 'income'" :item="store.sheet.value.item" />
    <FeedbackSheet v-else-if="store.sheet.value.kind === 'feedback'" :item="store.sheet.value.item" />
    <WorkplaceSheet v-else-if="store.sheet.value.kind === 'workplace'" />
    <BudgetSheet v-else />
  </template>
  <div id="toast" role="status" :hidden="!store.toast.value">
    <span>{{ store.toast.value?.text }}</span>
    <button v-if="store.toast.value?.undo" @click="store.undoLast()">되돌리기</button>
  </div>
</template>
