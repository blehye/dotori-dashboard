<script setup lang="ts">
const model = defineModel<boolean>({ required: true })
defineProps<{ label: string, about: string }>()
</script>

<template>
  <label class="sw wide"><span><b>{{ label }}</b><span>{{ about }}</span></span><input v-model="model" type="checkbox"></label>
</template>
