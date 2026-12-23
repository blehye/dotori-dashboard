<script setup lang="ts">
import type { Expense } from '~/utils/types'

const props = defineProps<{ item?: Expense }>()
const store = useStore()
const amount = ref(props.item?.amount ?? 0)
const category = ref(props.item?.category ?? 'food')
const name = ref(props.item?.name ?? '')
// 앞날을 골라 둔 채로 입력하면 오늘로 둔다. 지출은 오늘까지만 적을 수 있다.
const picked = store.pickedDay.value
const refund = ref(props.item?.kind === 'refund')
const dating = ref(props.item?.dating ?? false)
const date = ref(props.item?.spent_on ?? (picked && picked <= store.today.value ? picked : store.today.value))
const { busy, error, submit } = useSubmit()

const save = () => submit(async () => {
  if (!amount.value) throw new FormError('금액을 입력해 주세요')
  if (!date.value) throw new FormError('날짜를 골라 주세요')
  if (date.value > store.today.value) throw new FormError('오늘까지의 날짜만 고를 수 있어요')
  await store.saveExpense({
    id: props.item?.id, amount: amount.value, category: category.value, spent_on: date.value,
    name: name.value.trim() || `${categoryOf(category.value).label}${refund.value ? ' 환급' : ''}`,
    kind: refund.value ? 'refund' : 'spend', dating: !refund.value && dating.value,
  }, props.item?.spent_on)
})
const remove = () => submit(() => store.removeExpense(props.item!))
</script>

<template>
  <AppSheet :title="item ? '지출 고치기' : '지출 입력'" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <div v-if="store.upgraded.value" class="seg full" role="group" aria-label="쓴 돈인지 돌려받은 돈인지">
        <button type="button" :aria-pressed="!refund" @click="refund = false">쓴 돈</button><button type="button" :aria-pressed="refund" @click="refund = true">돌려받은 돈</button>
      </div>
      <AmountField v-model="amount" quick />
      <CategoryPicker v-model="category" kind="expense" :legend="refund ? '어디에서 뺄까요' : '분류'" />
      <div class="two">
        <label class="fld">내용<input v-model="name" autocomplete="off" maxlength="60" :placeholder="refund ? '예: K-패스 환급' : '예: 라떼'"></label>
        <label class="fld">날짜<input v-model="date" type="date" :max="store.today.value"></label>
      </div>
      <p v-if="refund" class="info">{{ categoryOf(category).label }}에서 {{ amount ? won(amount) : '이 금액' }}을 빼요. 부수입에는 들어가지 않아요.</p>
      <SwitchRow v-else-if="store.upgraded.value" v-model="dating" label="데이트" about="분류는 그대로 두고 따로 모아서 볼 수 있어요" />
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button v-if="item" type="button" class="btn del" :disabled="busy" @click="remove">삭제</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
