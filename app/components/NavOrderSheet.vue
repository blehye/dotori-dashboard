<script setup lang="ts">
const store = useStore()
const stock = useStock()
const order = ref([...stock.nav.value])
const { busy, error, submit } = useSubmit()
const said = ref('')
const isDefault = computed(() => order.value.every((n, i) => n.to === NAV[i]!.to))
function move(i: number, by: number) {
  const list = [...order.value], [x] = list.splice(i, 1)
  list.splice(i + by, 0, x!)
  order.value = list
  said.value = `${x!.label} ${i + by + 1}번째`
}
</script>

<template>
  <AppSheet title="메뉴 순서" @close="store.closeSheet()">
    <form novalidate @submit.prevent="submit(() => stock.saveNav(order.map(n => n.to)))">
      <ol class="order">
        <template v-for="(n, i) in order" :key="n.to">
          <li v-if="i === TAB_COUNT" class="day" aria-hidden="true">여기부터는 ‘전체’를 누르면 나와요</li>
          <li class="row">
            <AppIcon :name="n.icon" /><span class="m"><b>{{ n.label }}</b></span>
            <button type="button" :disabled="i === 0" :aria-label="`${n.label} 위로`" @click="move(i, -1)"><AppIcon name="up" /></button>
            <button type="button" :disabled="i === order.length - 1" :aria-label="`${n.label} 아래로`" @click="move(i, 1)"><AppIcon name="dn" /></button>
          </li>
        </template>
      </ol>
      <p class="hide" role="status">{{ said }}</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act"><button type="button" class="btn soft" :disabled="isDefault" @click="order = [...NAV]">처음 순서로</button><button class="btn" :disabled="busy">저장</button></div>
    </form>
  </AppSheet>
</template>
