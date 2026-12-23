<script setup lang="ts">
import type { NewItem } from '~/composables/useStock'

const props = defineProps<{ stock: string, group?: string }>()
const store = useStore()
const { addItems } = useStock()
const kind = kindOf(props.stock)
const group = ref(props.group ?? Object.keys(kind.groups ?? {})[0] ?? '')
const word = computed(() => groupLabel(props.stock, group.value || null))
const name = ref('')
const names = ref<NewItem[]>([])
const shape = ref<string | null>(null)
const color = ref<string | null>(null)
// 분류마다 모양과 색이 다르므로 분류를 바꾸면 다시 이름으로 짐작한다.
watch(group, () => { shape.value = color.value = null })
const category = computed(() => group.value || null)
const { busy, error, submit } = useSubmit()

function push() {
  const t = name.value.trim()
  if (!t) return
  names.value.push({ name: t, shape: shape.value, color: color.value })
  name.value = ''
  shape.value = color.value = null
}
const save = () => submit(async () => {
  push() // 추가를 누르지 않고 바로 저장해도 적던 이름을 넣는다.
  if (!names.value.length) throw new FormError('이름을 먼저 적어 주세요')
  await addItems(props.stock, category.value, names.value)
})
</script>

<template>
  <AppSheet :title="`${kind.label} 등록`" @close="store.closeSheet()">
    <GroupPicker v-if="kind.groups" v-model="group" :kind="props.stock" />
    <form class="push" novalidate @submit.prevent="push">
      <label class="fld">이름<input v-model="name" autocomplete="off" maxlength="60" :placeholder="kind.example" enterkeyhint="done" autofocus></label>
      <button class="btn soft">추가</button>
    </form>
    <button type="button" class="link" style="justify-self:start" @click="names.push({ name: `이름 없는 ${word}` })">이름이 기억나지 않으면 1개만 더하기</button>
    <LookPicker v-model:shape="shape" v-model:color="color" :kind="props.stock" :group="category" :name="name" />
    <ul v-if="names.length" class="queue" aria-label="저장할 물건">
      <li v-for="(n, i) in names" :key="i"><ProductArt :item="{ kind: props.stock, category, ...n }" />{{ n.name }}<button type="button" :aria-label="`${n.name} 빼기`" @click="names.splice(i, 1)"><AppIcon name="x" /></button></li>
    </ul>
    <p v-else class="sub">이름을 적고 추가를 누르면 여기에 쌓여요. 다 적은 다음 한 번에 저장해요.</p>
    <p v-if="error" class="err" role="alert">{{ error }}</p>
    <div class="act"><button type="button" class="btn" :disabled="busy" @click="save">{{ names.length ? `${word} ${names.length}개 저장` : '저장' }}</button></div>
  </AppSheet>
</template>
