<script setup lang="ts">
const store = useStore()
const stock = useStock()
const chosen = ref([...stock.kinds.value])
const { busy, error, submit } = useSubmit()
</script>

<template>
  <AppSheet title="창고 종류 바꾸기" @close="store.closeSheet()">
    <form novalidate @submit.prevent="submit(() => stock.saveKinds(chosen))">
      <KindPicker v-model="chosen" />
      <p class="sub">체크를 끄면 창고에서 숨겨져요. 적어둔 물건은 지워지지 않아서, 다시 켜면 그대로 나와요.</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act"><button class="btn" :disabled="busy">저장</button></div>
    </form>
  </AppSheet>
</template>
