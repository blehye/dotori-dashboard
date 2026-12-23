<script setup lang="ts">
import type { Recurring } from '~/utils/types'

const props = defineProps<{ item?: Recurring }>()
const store = useStore()
const amount = ref(props.item?.amount ?? 0)
const category = ref(props.item?.category ?? 'sub')
const name = ref(props.item?.name ?? '')
const day = ref<number | ''>(props.item?.day ?? Number(store.today.value.slice(8)))
const every = ref(props.item?.every ?? 1)
// 매달이 아니면 어느 달에 내는지 알아야 해서 날짜로 받는다.
const firstNext = props.item ? nextPayment(props.item, store.today.value) : store.today.value
const next = ref(firstNext)
/** 31일 결제는 짧은 달에 말일로 보이므로, 날짜를 바꾸지 않았으면 원래 결제일을 지킨다. */
const nextDay = computed(() => props.item && next.value === firstNext ? props.item.day : Number(next.value.slice(8)))
const payMonths = computed(() => {
  if (!next.value) return ''
  const start = monthOf(next.value)
  return Array.from({ length: 12 / every.value }, (_, i) => Number(addMonths(start, i * every.value).slice(5))).sort((a, b) => a - b).map(m => `${m}월`).join(', ')
})
const { busy, error, submit } = useSubmit()

const save = () => submit(async () => {
  if (!amount.value) throw new FormError('금액을 입력해 주세요')
  const many = every.value > 1, now = store.thisMonth.value
  if (many) {
    if (!next.value) throw new FormError('다음 결제일을 골라 주세요')
    const ahead = monthsBetween(now, monthOf(next.value))
    if (ahead < 0) throw new FormError('다음 결제일은 이번 달부터 고를 수 있어요')
    if (ahead >= every.value) throw new FormError(`다음 결제일은 앞으로 ${every.value}개월 안에서 골라 주세요`)
  }
  const d = many ? nextDay.value : Number(day.value)
  if (!Number.isInteger(d) || d < 1 || d > 31) throw new FormError('결제일은 1일부터 31일 사이로 입력해 주세요')
  await store.saveRecurring({ amount: amount.value, category: category.value, day: d, every: every.value, anchor: many ? firstOf(monthOf(next.value)) : null, name: name.value.trim() || categoryOf(category.value).label }, props.item?.id)
})
const remove = () => submit(() => store.removeRecurring(props.item!))
</script>

<template>
  <AppSheet :title="item ? '정기결제 고치기' : '정기결제 추가'" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <AmountField v-model="amount" />
      <CategoryPicker v-model="category" kind="expense" legend="분류" />
      <fieldset v-if="store.upgraded.value">
        <legend>얼마나 자주 내나요</legend>
        <div class="seg full"><button v-for="n in [1, 2, 3, 6, 12]" :key="n" type="button" :aria-pressed="every === n" @click="every = n">{{ n === 1 ? '매달' : n === 12 ? '1년' : `${n}개월` }}</button></div>
      </fieldset>
      <div class="two">
        <label class="fld">내용<input v-model="name" autocomplete="off" maxlength="60" placeholder="예: 음악 앱"></label>
        <label v-if="every > 1" class="fld">다음 결제일<input v-model="next" type="date" :min="firstOf(store.thisMonth.value)"></label>
        <label v-else class="fld">매달 결제일<input v-model="day" type="number" inputmode="numeric" min="1" max="31"></label>
      </div>
      <p v-if="every > 1 && next" class="info">{{ payMonths }} {{ nextDay }}일에 나가요.<template v-if="amount"><br>한 달로 나누면 <b>{{ won(amount / every) }}</b>이에요.</template></p>
      <p v-if="item" class="info">이번 달부터 바뀌고, 지난달까지의 기록은 그대로 남아요.</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button v-if="item" type="button" class="btn del" :disabled="busy" @click="remove">그만 내기</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
