<script setup lang="ts">
const props = defineProps<{ category: string, amount: number, max: number, total: number, kind?: 'expense' | 'income', selectable?: boolean, selected?: boolean }>()
defineEmits<{ pick: [] }>()
const c = computed(() => categoryOf(props.category, props.kind))
const share = computed(() => Math.round(props.amount / props.total * 100))
</script>

<template>
  <component
    :is="selectable ? 'button' : 'div'" class="cat" :title="`${c.label} ${won(amount)}, ${share}%`"
    :aria-pressed="selectable ? selected : undefined" @click="selectable && $emit('pick')"
  >
    <span>{{ c.label }}</span>
    <span class="bar"><i :style="{ width: `${amount / max * 100}%` }" /></span>
    <span class="num">{{ won(amount) }}</span>
  </component>
</template>
