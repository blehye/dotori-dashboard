<script setup lang="ts">
import type { Income } from '~/utils/types'

const props = defineProps<{ item?: Income }>()
const store = useStore()
const gross = ref(props.item?.gross ?? 0)
const withheld = ref(props.item?.withheld ?? false)
const pending = ref(props.item?.pending ?? false)
const category = ref(props.item?.category ?? 'work')
const name = ref(props.item?.name ?? '')
const date = ref(props.item?.received_on ?? store.today.value)
const net = computed(() => withheld.value ? afterWithholding(gross.value) : gross.value)
const { busy, error, submit } = useSubmit()

const save = () => submit(async () => {
  if (!gross.value) throw new FormError('금액을 입력해 주세요')
  if (!date.value) throw new FormError('날짜를 골라 주세요')
  if (!pending.value && date.value > store.today.value) throw new FormError('앞으로 받을 돈이면 "아직 못 받았어요"를 켜 주세요')
  await store.saveIncome({
    id: props.item?.id, gross: gross.value, amount: net.value, withheld: withheld.value, pending: pending.value,
    category: category.value, received_on: date.value, name: name.value.trim() || categoryOf(category.value, 'income').label,
  })
})
const remove = () => submit(() => store.removeIncome(props.item!))
</script>

<template>
  <AppSheet :title="item ? '부수입 고치기' : '부수입 입력'" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <AmountField v-model="gross" />
      <label class="sw"><input v-model="withheld" type="checkbox">3.3% 세금을 떼고 받아요</label>
      <p v-if="withheld && gross" class="info">세금 약 {{ won(gross - net) }}을 빼고 <b>{{ won(net) }}</b>을 받아요</p>
      <CategoryPicker v-model="category" kind="income" legend="어떤 일" />
      <div class="two">
        <label class="fld">내용<input v-model="name" autocomplete="off" maxlength="60" placeholder="예: 원고 작성"></label>
        <label class="fld">입금 날짜<input v-model="date" type="date"></label>
      </div>
      <label class="sw"><input v-model="pending" type="checkbox">아직 못 받았어요</label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button v-if="item" type="button" class="btn del" :disabled="busy" @click="remove">삭제</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
