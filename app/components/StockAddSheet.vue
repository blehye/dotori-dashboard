<script setup lang="ts">
const props = defineProps<{ stock: string, group?: string }>()
const store = useStore()
const { addItems } = useStock()
const kind = kindOf(props.stock)
const group = ref(props.group ?? Object.keys(kind.groups ?? {})[0] ?? '')
const word = computed(() => groupLabel(props.stock, group.value || null))
const name = ref('')
const names = ref<string[]>([])
const { busy, error, submit } = useSubmit()

function push() {
  const t = name.value.trim()
  if (t) names.value.push(t)
  name.value = ''
}
const save = () => submit(async () => {
  push() // 추가를 누르지 않고 바로 저장해도 적던 이름을 넣는다.
  if (!names.value.length) throw new FormError('이름을 먼저 적어 주세요')
  await addItems(props.stock, group.value || null, names.value)
})
</script>

<template>
  <AppSheet :title="`${kind.label} 등록`" @close="store.closeSheet()">
    <GroupPicker v-if="kind.groups" v-model="group" :kind="props.stock" />
    <form class="push" novalidate @submit.prevent="push">
      <label class="fld">이름<input v-model="name" autocomplete="off" maxlength="60" :placeholder="kind.example" enterkeyhint="done" autofocus></label>
      <button class="btn soft">추가</button>
    </form>
    <button type="button" class="link" style="justify-self:start" @click="names.push(`이름 없는 ${word}`)">이름이 기억나지 않으면 1개만 더하기</button>
    <ul v-if="names.length" class="queue" aria-label="저장할 물건">
      <li v-for="(n, i) in names" :key="i">{{ n }}<button type="button" :aria-label="`${n} 빼기`" @click="names.splice(i, 1)"><AppIcon name="x" /></button></li>
    </ul>
    <p v-else class="sub">이름을 적고 추가를 누르면 여기에 쌓여요. 다 적은 다음 한 번에 저장해요.</p>
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <div class="act"><button type="button" class="btn" :disabled="busy" @click="save">{{ names.length ? `${word} ${names.length}개 저장` : '저장' }}</button></div>
  </AppSheet>
</template>
