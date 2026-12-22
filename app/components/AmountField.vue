<script setup lang="ts">
const model = defineModel<number>({ required: true })
defineProps<{ label?: string, quick?: boolean }>()
const text = computed(() => model.value ? model.value.toLocaleString('ko-KR') : '')
function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  model.value = parseWon(el.value)
  el.value = text.value
}
</script>

<template>
  <label class="fld amt">{{ label ?? '금액' }}
    <input :value="text" inputmode="numeric" autocomplete="off" placeholder="0" autofocus @input="onInput"><span>원</span>
  </label>
  <div v-if="quick" class="plus">
    <button v-for="[n, t] in ([[1000, '+1천'], [5000, '+5천'], [10000, '+1만'], [50000, '+5만']] as const)" :key="n" type="button" @click="model += n">{{ t }}</button>
  </div>
</template>
