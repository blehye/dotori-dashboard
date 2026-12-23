<script setup lang="ts">
const store = useStore()
const { nav } = useStock()
const feedback = useFeedback()
const route = useRoute()
</script>

<template>
  <AppSheet title="전체 메뉴" @close="store.closeSheet()">
    <nav class="menu" aria-label="전체 메뉴">
      <NuxtLink v-for="n in nav" :key="n.to" :to="n.to" :aria-current="route.path === n.to ? 'page' : undefined" @click="store.closeSheet()">
        <AppIcon :name="n.icon" />{{ n.label }}<b v-if="n.to === '/settings' && feedback.fresh.value" class="badge">새 의견 {{ feedback.fresh.value }}</b>
      </NuxtLink>
    </nav>
    <button class="btn soft" @click="store.sheet.value = { kind: 'nav-order' }">메뉴 순서 바꾸기</button>
  </AppSheet>
</template>
