<script setup lang="ts">
import type { Entry } from '~/utils/types'

defineProps<{ entry: Entry }>()
const store = useStore()
</script>

<template>
  <li>
    <button class="row" @click="store.openEntry(entry)">
      <CategoryTile :category="entry.category" />
      <span class="m"><b>{{ entry.name }}</b><span>{{ categoryOf(entry.category).label }}{{ entry.recurringId ? ', 매달 자동' : '' }}</span></span>
      <span class="num">{{ won(entry.amount) }}</span>
    </button>
  </li>
</template>
