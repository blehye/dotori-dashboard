<script setup lang="ts">
import type { Member } from '~/utils/types'

const store = useStore()
const { members, load, setStatus } = useMembers()
const working = ref(false)
async function run(job: () => Promise<void>) {
  if (working.value) return
  working.value = true
  try { await job() }
  catch (e) { store.say(errorText(e)) }
  finally { working.value = false }
}
onMounted(() => run(load))
const ORDER = { pending: 0, approved: 1, rejected: 2 }
const LABEL = { pending: '승인을 기다려요', approved: '쓰고 있어요', rejected: '쓸 수 없어요' }
const others = computed(() => members.value.filter(m => !m.is_admin).sort((a, b) => ORDER[a.status] - ORDER[b.status]))
const decide = (m: Member, status: 'approved' | 'rejected') => run(async () => {
  const before = m.status
  await setStatus(m, status)
  store.say(status === 'approved' ? `${m.username} 승인했어요` : before === 'pending' ? `${m.username} 거절했어요` : `${m.username} 이제 쓸 수 없어요`)
})
</script>

<template>
  <section class="card">
    <h2>함께 쓰는 사람</h2>
    <p class="sub">가입한 사람은 승인해야 쓸 수 있고, 각자 자기 기록만 볼 수 있어요</p>
    <ul>
      <li v-for="m in others" :key="m.user_id">
        <div class="row" style="flex-wrap:wrap">
          <span class="m" style="flex-basis:140px"><b>{{ m.username }}</b><span>{{ LABEL[m.status] }}, {{ longDate(toIso(new Date(m.created_at))) }} 가입</span></span>
          <button v-if="m.status !== 'approved'" class="ok" :disabled="working" @click="decide(m, 'approved')">승인</button>
          <button v-if="m.status !== 'rejected'" class="chip hot" :disabled="working" @click="decide(m, 'rejected')">{{ m.status === 'pending' ? '거절' : '못 쓰게 하기' }}</button>
        </div>
      </li>
    </ul>
    <p v-if="!others.length" class="empty">아직 가입한 사람이 없어요</p>
  </section>
</template>
