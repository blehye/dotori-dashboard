<script setup lang="ts">
// 폰에서는 아래에서, 맥북에서는 가운데에 뜨는 입력창
defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
const el = useTemplateRef<HTMLDialogElement>('el')
onMounted(() => el.value?.showModal())
// 저장하고 닫힐 때도 창을 열기 전에 있던 곳으로 초점을 돌려준다.
onBeforeUnmount(() => el.value?.close())
</script>

<template>
  <dialog ref="el" aria-labelledby="sheet-title" @close="emit('close')" @click.self="el?.close()">
    <div class="sheet">
      <div class="dh">
        <h2 id="sheet-title">{{ title }}</h2>
        <button type="button" aria-label="닫기" @click="el?.close()"><AppIcon name="x" /></button>
      </div>
      <slot />
    </div>
  </dialog>
</template>
