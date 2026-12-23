<script setup lang="ts">
import type { Expense } from '~/utils/types'

const props = defineProps<{ item?: Expense }>()
const store = useStore()
const amount = ref(props.item?.amount ?? 0)
const category = ref(props.item?.category ?? 'cafe')
const name = ref(props.item?.name ?? '')
// 앞날을 골라 둔 채로 입력하면 오늘로 둔다. 지출은 오늘까지만 적을 수 있다.
const picked = store.pickedDay.value
const date = ref(props.item?.spent_on ?? (picked && picked <= store.today.value ? picked : store.today.value))
const { busy, error, submit } = useSubmit()

const save = () => submit(async () => {
  if (!amount.value) throw new FormError('금액을 입력해 주세요')
  if (!date.value) throw new FormError('날짜를 골라 주세요')
  if (date.value > store.today.value) throw new FormError('오늘까지의 날짜만 고를 수 있어요')
  await store.saveExpense({
    id: props.item?.id, amount: amount.value, category: category.value, spent_on: date.value,
    name: name.value.trim() || categoryOf(category.value).label,
  }, props.item?.spent_on)
})
const remove = () => submit(() => store.removeExpense(props.item!))
</script>

<template>
  <AppSheet :title="item ? '지출 고치기' : '지출 입력'" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <AmountField v-model="amount" quick />
      <CategoryPicker v-model="category" kind="expense" legend="분류" />
      <div class="two">
        <label class="fld">내용<input v-model="name" autocomplete="off" maxlength="60" placeholder="예: 라떼"></label>
        <label class="fld">날짜<input v-model="date" type="date" :max="store.today.value"></label>
      </div>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button v-if="item" type="button" class="btn del" :disabled="busy" @click="remove">삭제</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
