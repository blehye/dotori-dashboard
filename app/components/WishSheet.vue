<script setup lang="ts">
const props = defineProps<{ stock?: string, group?: string }>()
const store = useStore()
const stock = useStock()
const kind = ref(props.stock ?? stock.kinds.value[0]!)
const group = ref(props.group ?? '')
const groups = computed(() => kindOf(kind.value).groups)
watch(kind, () => { group.value = '' })
watchEffect(() => { if (groups.value && !group.value) group.value = Object.keys(groups.value)[0]! })
const name = ref('')
const price = ref(0)
const own = computed(() => ownText(stock.items.value, kind.value, group.value || null, name.value))
const { busy, error, submit } = useSubmit()
const save = () => submit(async () => {
  if (!name.value.trim()) throw new FormError('이름을 적어 주세요')
  if (!price.value) throw new FormError('가격을 적어 주세요')
  await stock.addWish({ kind: kind.value, category: groups.value ? group.value : null, name: name.value.trim(), price: price.value })
})
</script>

<template>
  <AppSheet title="사고 싶은 것 적기" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <div v-if="stock.kinds.value.length > 1" class="seg tabs" role="group" aria-label="종류">
        <button v-for="k in stock.kinds.value" :key="k" type="button" :aria-pressed="kind === k" @click="kind = k">{{ kindOf(k).label }}</button>
      </div>
      <GroupPicker v-if="groups" v-model="group" :kind="kind" />
      <p class="info" aria-live="polite"><b>{{ own }}</b></p>
      <label class="fld">이름<input v-model="name" autocomplete="off" maxlength="60" placeholder="사고 싶은 것"></label>
      <AmountField v-model="price" label="가격" />
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act"><button class="btn" :disabled="busy">{{ WAIT_DAYS }}일 고민하기</button></div>
    </form>
  </AppSheet>
</template>
