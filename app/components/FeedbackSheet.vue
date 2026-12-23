<script setup lang="ts">
import type { Feedback, FeedbackStatus } from '~/utils/types'

const props = defineProps<{ item: Feedback }>()
const store = useStore()
const { answer } = useFeedback()
const status = ref<FeedbackStatus>(props.item.status)
const reply = ref(props.item.reply ?? '')
const { busy, error, submit } = useSubmit()
</script>

<template>
  <AppSheet title="답하기" @close="store.closeSheet()">
    <div class="info">
      <p><b>{{ item.username }}</b>, {{ FEEDBACK_KINDS[item.kind] }}</p>
      <p class="body">{{ item.body }}</p>
    </div>
    <form novalidate @submit.prevent="submit(() => answer(item, status, reply))">
      <div class="pills" role="group" aria-label="상태">
        <button v-for="(label, key) in FEEDBACK_STATUS" :key="key" type="button" :aria-pressed="status === key" @click="status = key">{{ label }}</button>
      </div>
      <label class="fld">답변<textarea v-model="reply" :maxlength="FEEDBACK_MAX" placeholder="비워 두면 상태만 바뀌어요" /></label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act"><button class="btn" :disabled="busy">저장</button></div>
    </form>
  </AppSheet>
</template>
