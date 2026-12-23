<script setup lang="ts">
const props = defineProps<{ kind: string, selected?: string | null }>()
const stock = useStock()
const count = (g: string) => stock.items.value.filter(i => i.kind === props.kind && i.category === g).length
</script>

<template>
  <div class="tiles">
    <NuxtLink v-for="(g, key) in kindOf(kind).groups" :key="key" :to="{ path: '/stock', query: { t: kind, g: key } }" :replace="!!selected" :aria-current="selected === key ? 'true' : undefined">
      <AppIcon :name="g.icon" /><span>{{ g.label }}</span><b>{{ count(String(key)) }}개</b>
    </NuxtLink>
  </div>
</template>
