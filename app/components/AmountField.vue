<script setup lang="ts">
const model = defineModel<number>({ required: true })
defineProps<{ label?: string }>()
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
</template>
