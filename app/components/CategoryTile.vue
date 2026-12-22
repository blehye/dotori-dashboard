<script setup lang="ts">
const props = defineProps<{ category: string, kind?: 'expense' | 'income' }>()
const c = computed(() => categoryOf(props.category, props.kind))
</script>

<template>
  <span class="ic"><AppIcon :name="c.icon" /></span>
</template>
