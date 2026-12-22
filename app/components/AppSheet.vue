<script setup lang="ts">
// 폰에서는 아래에서, 맥북에서는 가운데에 뜨는 입력창
defineProps<{ title: string }>()
const emit = defineEmits<{ close: [] }>()
const el = useTemplateRef<HTMLDialogElement>('el')
onMounted(() => el.value?.showModal())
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
