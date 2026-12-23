<script setup lang="ts">
const model = defineModel<string>({ required: true })
defineProps<{ kind: string }>()
</script>

<template>
  <fieldset>
    <legend>분류</legend>
    <div class="cats">
      <label v-for="(g, key) in kindOf(kind).groups" :key="key">
        <input v-model="model" type="radio" name="group" :value="key">
        <span class="ic"><AppIcon :name="g.icon" /></span>{{ g.label }}
      </label>
    </div>
  </fieldset>
</template>
