<script setup lang="ts">
import type { CategoryKind } from '~/utils/categories'

const props = defineProps<{ category: string, kind?: CategoryKind }>()
const c = computed(() => categoryOf(props.category, props.kind))
</script>

<template>
  <span class="ic"><AppIcon :name="c.icon" /></span>
</template>
