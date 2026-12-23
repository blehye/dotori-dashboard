<script setup lang="ts">
import type { Expense, Recurring } from '~/utils/types'

// 적금, ISA 처럼 모은 돈. 한 번 넣은 돈(item)과 매달 자동으로 적는 돈(auto)을 같이 다룬다.
const props = defineProps<{ item?: Expense, auto?: Recurring }>()
const store = useStore()
const old = props.item ?? props.auto
const amount = ref(old?.amount ?? 0)
const category = ref(old?.category ?? 'deposit')
const name = ref(old?.name ?? '')
const date = ref(props.item?.spent_on ?? store.today.value)
const monthly = ref(!!props.auto)
const day = ref<number | ''>(props.auto?.day ?? Number(store.today.value.slice(8)))
const { busy, error, submit } = useSubmit()

const save = () => submit(async () => {
  if (!amount.value) throw new FormError('금액을 입력해 주세요')
  const x = { amount: amount.value, category: category.value, name: name.value.trim() || categoryOf(category.value, 'saving').label }
  if (monthly.value) {
    const d = Number(day.value)
    if (!Number.isInteger(d) || d < 1 || d > 31) throw new FormError('넣는 날은 1일부터 31일 사이로 입력해 주세요')
    return store.saveRecurring({ ...x, day: d }, props.auto?.id, 'saving')
  }
  if (!date.value) throw new FormError('날짜를 골라 주세요')
  if (date.value > store.today.value) throw new FormError('오늘까지의 날짜만 고를 수 있어요')
  await store.saveExpense({ ...x, id: props.item?.id, spent_on: date.value, kind: 'saving' })
})
const remove = () => submit(() => props.auto ? store.removeRecurring(props.auto) : store.removeExpense(props.item!))
</script>

<template>
  <AppSheet :title="old ? '모은 돈 고치기' : '모은 돈 입력'" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <AmountField v-model="amount" />
      <CategoryPicker v-model="category" kind="saving" legend="어디에 넣었나요" />
      <div class="two">
        <label class="fld">내용<input v-model="name" autocomplete="off" maxlength="60" placeholder="예: 청년 적금"></label>
        <label v-if="monthly" class="fld">매달 넣는 날<input v-model="day" type="number" inputmode="numeric" min="1" max="31"></label>
        <label v-else class="fld">날짜<input v-model="date" type="date" :max="store.today.value"></label>
      </div>
      <SwitchRow v-if="!old" v-model="monthly" label="매달 자동으로 적기" :about="monthly && day ? `매달 ${day}일에 ${won(amount)}씩 적혀요` : '한 번만 정하면 매달 적혀요'" />
      <p class="info">{{ auto ? '이번 달부터 바뀌고, 지난달까지의 기록은 그대로 남아요.' : '쓴 돈과 예산에는 들어가지 않아요.' }}</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button v-if="old" type="button" class="btn del" :disabled="busy" @click="remove">{{ auto ? '그만 넣기' : '삭제' }}</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
