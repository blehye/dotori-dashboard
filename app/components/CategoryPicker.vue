<script setup lang="ts">
const model = defineModel<string>({ required: true })
const props = defineProps<{ kind: 'expense' | 'income', legend: string }>()
const list = computed(() => props.kind === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES)
</script>

<template>
  <fieldset>
    <legend>{{ legend }}</legend>
    <div class="cats" :style="kind === 'income' ? 'grid-template-columns:repeat(5,minmax(0,1fr))' : ''">
      <label v-for="(c, key) in list" :key="key">
        <input v-model="model" type="radio" name="category" :value="key">
        <CategoryTile :category="String(key)" :kind="kind" />{{ c.label }}
      </label>
    </div>
  </fieldset>
</template>
