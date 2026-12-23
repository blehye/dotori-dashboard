<script setup lang="ts">
import type { CategoryKind } from '~/utils/categories'

const model = defineModel<string>({ required: true })
const props = defineProps<{ kind: CategoryKind, legend: string }>()
const list = computed(() => CATEGORIES[props.kind])
</script>

<template>
  <fieldset>
    <legend>{{ legend }}</legend>
    <div class="cats" :class="{ four: kind === 'saving' }">
      <label v-for="(c, key) in list" :key="key">
        <input v-model="model" type="radio" name="category" :value="key">
        <CategoryTile :category="String(key)" :kind="kind" />{{ c.label }}
      </label>
    </div>
  </fieldset>
</template>
