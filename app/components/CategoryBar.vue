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
    <CategoryTile :category="category" :kind="kind" />
    <p><span>{{ c.label }}</span><span class="num">{{ won(amount) }}</span></p>
    <span class="bar"><i :style="{ 'width': `${amount / max * 100}%`, '--k': c.bar }" /></span>
  </component>
</template>
