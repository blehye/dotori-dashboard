<script setup lang="ts">
const store = useStore()
const stock = useStock()
const { tab, group, openTab } = useStockView()
const chosen = ref<string[]>([])
const { busy, error, submit } = useSubmit()
// 모두 끄고 첫 화면으로 돌아왔을 때 전에 고른 것이 체크된 채로 남지 않게 한다.
watch(() => stock.kinds.value.join(), () => { chosen.value = [] })
const hidden = computed(() => stock.items.value.length > 0 || stock.wishes.value.some(w => w.bought === null))
const tabs = computed(() => [...stock.kinds.value.map(k => ({ key: k, label: kindOf(k).place })), { key: 'wish', label: '고민 유리병' }])
watch(() => stock.items.value, () => { stock.loadPhotos() }, { immediate: true })
</script>

<template>
  <p v-if="stock.loadError.value" class="warn" role="alert"><span>{{ stock.loadError.value }}</span><button class="btn soft" @click="stock.load()">다시 불러오기</button></p>
  <p v-else-if="!stock.ready.value" class="empty">불러오는 중이에요</p>
  <template v-else-if="stock.needsSetup.value">
    <h1>창고</h1>
    <p class="warn">데이터베이스 설정(SQL)을 한 번 더 실행하면 창고를 쓸 수 있어요. 관리자에게 알려 주세요.</p>
  </template>

  <form v-else-if="!stock.kinds.value.length" class="begin" novalidate @submit.prevent="submit(() => stock.saveKinds(chosen))">
    <svg aria-hidden="true"><use href="#i-acorn" /></svg>
    <h1>창고에 무엇을 넣을까요?</h1>
    <p class="sub">{{ hidden ? '적어둔 것은 지워지지 않았어요. 종류를 고르면 다시 나와요.' : '고른 것만 보여요. 나중에 언제든 바꿀 수 있어요.' }}</p>
    <KindPicker v-model="chosen" />
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <button class="btn" :disabled="busy || !chosen.length">{{ chosen.length ? '창고 만들기' : '하나 이상 골라 주세요' }}</button>
  </form>

  <div v-else class="room">
    <div class="phone roomtop">
      <div class="mt"><h1>창고</h1><button @click="store.sheet.value = { kind: 'stock-kinds' }">종류 바꾸기</button></div>
      <div class="seg tabs" role="group" aria-label="창고에서 볼 것">
        <button v-for="t in tabs" :key="t.key" :aria-pressed="tab === t.key" @click="openTab(t.key)">{{ t.label }}</button>
      </div>
      <NuxtLink v-if="group" class="back" :to="{ path: '/stock', query: { t: tab } }" replace><AppIcon name="prev" />{{ kindOf(tab).place }} 전체</NuxtLink>
    </div>
    <div class="top wide">
      <div><h1>창고</h1><p class="sub">사기 전에 집에 있는 것부터 확인해요</p></div>
      <button class="btn soft" @click="store.sheet.value = { kind: 'stock-kinds' }"><AppIcon name="gear" />종류 바꾸기</button>
      <button class="btn" @click="store.sheet.value = { kind: 'wish' }"><AppIcon name="plus" />사고 싶은 것 적기</button>
    </div>
    <template v-for="k in stock.kinds.value" :key="k">
      <StockGroups v-if="kindOf(k).groups" :class="{ off: tab !== k }" :kind="k" :group="tab === k ? group : null" />
      <StockCounts v-else :class="{ off: tab !== k }" :kind="k" />
    </template>
    <StockWishes :class="{ off: tab !== 'wish' }" />
  </div>
</template>
