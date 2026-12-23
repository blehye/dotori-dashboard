<script setup lang="ts">
const model = defineModel<number>({ required: true })
defineProps<{ label?: string }>()
// 휴대폰에서는 칸을 눌러야 키패드가 올라오게 하고, 키보드를 쓰는 컴퓨터에서만 바로 적을 수 있게 한다.
const typing = matchMedia('(pointer: fine)').matches
const text = computed(() => model.value ? model.value.toLocaleString('ko-KR') : '')
function onInput(e: Event) {
  const el = e.target as HTMLInputElement
  model.value = parseWon(el.value)
  el.value = text.value
}
</script>

<template>
  <label class="fld amt">{{ label ?? '금액' }}
    <input :value="text" inputmode="numeric" autocomplete="off" placeholder="0" :autofocus="typing" @input="onInput"><span>원</span>
  </label>
</template>
