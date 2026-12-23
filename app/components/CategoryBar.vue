<script setup lang="ts">
import type { CategoryKind } from '~/utils/categories'

const props = defineProps<{ category: string, amount: number, max: number, total: number, back?: number, kind?: CategoryKind, selectable?: boolean, selected?: boolean }>()
defineEmits<{ pick: [] }>()
const c = computed(() => categoryOf(props.category, props.kind))
const share = computed(() => props.total > 0 ? Math.max(0, Math.round(props.amount / props.total * 100)) : 0)
const width = computed(() => props.max > 0 ? Math.max(0, props.amount / props.max * 100) : 0)
</script>

<template>
  <component
    :is="selectable ? 'button' : 'div'" class="cat" :title="`${c.label} ${spentWon(amount)}, ${share}%`"
    :aria-pressed="selectable ? selected : undefined" @click="selectable && $emit('pick')"
  >
    <span>{{ c.label }}</span>
    <span class="bar"><i :style="{ width: `${width}%` }" /></span>
    <span class="num">{{ spentWon(amount) }}</span>
    <span v-if="back" class="less">{{ won(amount + back) }} 쓰고 {{ won(back) }} 돌려받음</span>
  </component>
</template>
