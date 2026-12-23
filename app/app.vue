<script setup lang="ts">
useHead({ htmlAttrs: { class: { windows: navigator.userAgent.includes('Windows') } } })
</script>

<template>
  <IconSprite />
  <NuxtLayout><NuxtPage /></NuxtLayout>
</template>
