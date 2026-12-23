<script setup lang="ts">
import type { StockItem } from '~/utils/types'

const props = defineProps<{ item: StockItem }>()
const store = useStore()
const stock = useStock()
const groups = kindOf(props.item.kind).groups
const name = ref(props.item.name)
const group = ref(props.item.category ?? '')
const qty = ref<number | ''>(props.item.qty)
const fresh = ref(props.item.fresh)
const keepOne = ref(props.item.keep_one)
const year = ref(props.item.expires?.slice(0, 4) ?? '')
const month = ref(props.item.expires?.slice(5) ?? '')
const thisYear = Number(store.today.value.slice(0, 4))
const years = [...new Set([...(year.value ? [Number(year.value)] : []), ...Array.from({ length: 8 }, (_, i) => thisYear - 1 + i)])].sort()
const shape = ref(props.item.shape ?? null)
const color = ref(props.item.color ?? null)
watch(group, () => { shape.value = color.value = null })
const draft = computed(() => ({ kind: props.item.kind, category: group.value || null, name: name.value, shape: shape.value, color: color.value }))
/** 보여줄 내 사진. 고치지 않았으면 저장된 사진 */
const photo = ref(stock.photos.value[props.item.photo ?? ''] ?? null)
const changed = ref(false)
const { busy, error, submit } = useSubmit()

async function choose(e: Event) {
  const input = e.target as HTMLInputElement, file = input.files?.[0]
  input.value = '' // 같은 사진을 다시 골라도 알아차리게 한다.
  if (!file) return
  error.value = ''
  try { photo.value = await shrinkPhoto(file); changed.value = true }
  catch (x) { error.value = x instanceof FormError ? x.message : '사진을 넣지 못했어요. 다른 사진을 골라 주세요' }
}
function drop() { photo.value = null; changed.value = true }

const save = () => submit(async () => {
  if (!name.value.trim()) throw new FormError('이름을 적어 주세요')
  if (!!year.value !== !!month.value) throw new FormError('유통기한은 연도와 월을 모두 골라 주세요')
  const n = Number(qty.value)
  if (qty.value === '' || !Number.isInteger(n) || n < 0 || n > 9999) throw new FormError('개수는 0부터 9999 사이로 적어 주세요')
  await stock.saveItem({ ...props.item, ...draft.value, name: name.value.trim(), qty: n, fresh: fresh.value, keep_one: keepOne.value, expires: year.value ? `${year.value}-${month.value}` : null }, changed.value ? photo.value : undefined)
  store.say('저장했어요')
})
const remove = () => submit(() => stock.removeItem(props.item))
</script>

<template>
  <AppSheet :title="`${kindOf(item.kind).label} 고치기`" @close="store.closeSheet()">
    <form novalidate @submit.prevent="save">
      <div class="portrait"><ProductArt :item="draft" :src="photo" /></div>
      <div class="btns">
        <label class="btn soft pickphoto"><input type="file" accept="image/*" @change="choose">{{ photo ? '사진 바꾸기' : '내 사진 넣기' }}</label>
        <button v-if="photo" type="button" class="btn soft" @click="drop">그림으로 보기</button>
      </div>
      <GroupPicker v-if="groups" v-model="group" :kind="item.kind" />
      <label class="fld">이름<input v-model="name" autocomplete="off" maxlength="60"></label>
      <label v-if="!groups" class="fld">개수<input v-model="qty" type="number" inputmode="numeric" min="0" max="9999"></label>
      <LookPicker v-if="!photo" v-model:shape="shape" v-model:color="color" :kind="item.kind" :group="draft.category" :name="name" />
      <fieldset>
        <legend>유통기한 (안 적어도 돼요)</legend>
        <div class="two">
          <select v-model="year" aria-label="유통기한 연도"><option value="">연도</option><option v-for="y in years" :key="y" :value="String(y)">{{ y }}년</option></select>
          <select v-model="month" aria-label="유통기한 월"><option value="">월</option><option v-for="m in 12" :key="m" :value="String(m).padStart(2, '0')">{{ m }}월</option></select>
        </div>
      </fieldset>
      <label v-if="groups" class="sw"><input v-model="fresh" type="checkbox">아직 안 뜯었어요</label>
      <label v-if="kindOf(item.kind).restock" class="sw"><input v-model="keepOne" type="checkbox">1개면 충분해요</label>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act">
        <button type="button" class="btn del" :disabled="busy" @click="remove">{{ groups ? '다 썼어요' : '삭제' }}</button>
        <button class="btn" :disabled="busy">저장</button>
      </div>
    </form>
  </AppSheet>
</template>
