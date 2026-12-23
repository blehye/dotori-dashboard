<script setup lang="ts">
import type { CategoryKind } from '~/utils/categories'

const model = defineModel<string>({ required: true })
const props = defineProps<{ kind: CategoryKind, legend: string }>()
const list = computed(() => Object.entries(CATEGORIES[props.kind]))
const rest = computed(() => list.value.filter(([, c]) => c.more))
/** 접어 둔 분류를 이미 골랐으면 펼친 채로 연다. */
const open = ref(rest.value.some(([key]) => key === model.value))
const shown = computed(() => list.value.filter(([, c]) => open.value || !c.more))
const hint = computed(() => {
  const mine = rest.value.find(([key]) => key === model.value)
  return mine ? `${mine[1].label} 고름` : rest.value.map(([, c]) => c.label).join(', ')
})
</script>

<template>
  <fieldset>
    <legend>{{ legend }}</legend>
    <div class="cats" :class="{ four: kind === 'saving' }">
      <label v-for="[key, c] in shown" :key="key">
        <input v-model="model" type="radio" name="category" :value="key">
        <CategoryTile :category="key" :kind="kind" />{{ c.label }}
      </label>
    </div>
    <button v-if="rest.length" type="button" class="unfold" :aria-expanded="open" @click="open = !open">
      <template v-if="open">접기<AppIcon name="up" /></template>
      <template v-else><b>더보기</b><span>{{ hint }}</span><AppIcon name="dn" /></template>
    </button>
  </fieldset>
</template>
