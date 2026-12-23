<script setup lang="ts">
const model = defineModel<string[]>({ required: true })
</script>

<template>
  <fieldset>
    <legend class="hide">창고에 넣을 종류</legend>
    <label v-for="(k, key) in STOCK_KINDS" :key="key" class="kind">
      <AppIcon :name="k.icon" /><span class="m"><b>{{ k.label }}</b><span>{{ k.about }}</span></span>
      <input v-model="model" type="checkbox" :value="key">
    </label>
  </fieldset>
</template>
