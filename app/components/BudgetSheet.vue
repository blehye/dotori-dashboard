<script setup lang="ts">
const store = useStore()
const amount = ref(store.settings.value?.budget ?? 0)
const { busy, error, submit } = useSubmit()
const save = () => submit(async () => {
  if (!amount.value) throw new FormError('예산을 입력해 주세요')
  await store.saveBudget(amount.value)
})
</script>

<template>
  <AppSheet title="한 달 예산" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <AmountField v-model="amount" />
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act"><button class="btn" :disabled="busy">저장</button></div>
    </form>
  </AppSheet>
</template>
