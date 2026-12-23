<script setup lang="ts">
import type { Entry } from '~/utils/types'

// 가계부 한 줄. 홈에서는 아이콘 없이(plain), 모은 돈에서는 날짜와 함께(dated) 보여준다.
defineProps<{ entry: Entry, kind?: 'expense' | 'saving', plain?: boolean, dated?: boolean }>()
const store = useStore()
</script>

<template>
  <li>
    <button class="row" @click="store.openEntry(entry)">
      <CategoryTile v-if="!plain" :category="entry.category" :kind="kind" />
      <span class="m">
        <b>{{ entry.name }}<i v-if="entry.amount < 0" class="tag">환급</i><i v-if="entry.dating" class="tag">데이트</i></b>
        <span>{{ dated ? longDate(entry.date) : categoryOf(entry.category, kind).label }}{{ entry.recurringId ? `, ${everyLabel(entry.every)} 자동` : '' }}</span>
      </span>
      <span class="num" :class="{ back: entry.amount < 0 }">{{ spentWon(entry.amount) }}</span>
    </button>
  </li>
</template>
