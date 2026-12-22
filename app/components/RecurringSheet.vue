<script setup lang="ts">
import type { Recurring } from '~/utils/types'

const props = defineProps<{ item?: Recurring }>()
const store = useStore()
const amount = ref(props.item?.amount ?? 0)
const category = ref(props.item?.category ?? 'sub')
const name = ref(props.item?.name ?? '')
const day = ref<number | ''>(props.item?.day ?? Number(store.today.value.slice(8)))
const { busy, error, submit } = useSubmit()

const save = () => submit(async () => {
  if (!amount.value) throw new FormError('금액을 입력해 주세요')
  const d = Number(day.value)
  if (!Number.isInteger(d) || d < 1 || d > 31) throw new FormError('결제일은 1일부터 31일 사이로 입력해 주세요')
  await store.saveRecurring({ amount: amount.value, category: category.value, day: d, name: name.value.trim() || categoryOf(category.value).label }, props.item?.id)
})
const remove = () => submit(() => store.removeRecurring(props.item!))
</script>

<template>
  <AppSheet :title="item ? '정기결제 고치기' : '정기결제 추가'" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <AmountField v-model="amount" />
      <CategoryPicker v-model="category" kind="expense" legend="분류" />
      <div class="two">
        <label class="fld">내용<input v-model="name" autocomplete="off" maxlength="60" placeholder="예: 음악 앱"></label>
        <label class="fld">매달 결제일<input v-model="day" type="number" inputmode="numeric" min="1" max="31"></label>
      </div>
      <p v-if="item" class="info">이번 달부터 바뀌고, 지난달까지의 기록은 그대로 남아요.</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button v-if="item" type="button" class="btn del" :disabled="busy" @click="remove">그만 내기</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
