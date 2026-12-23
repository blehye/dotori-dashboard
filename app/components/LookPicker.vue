<script setup lang="ts">
// 그림의 모양과 색 고르기. 고르지 않으면 이름으로 짐작한 것이 골라져 보인다.
const props = defineProps<{ kind: string, group: string | null, name: string }>()
const shape = defineModel<string | null>('shape', { required: true })
const color = defineModel<string | null>('color', { required: true })
const base = computed(() => ({ kind: props.kind, category: props.group, name: props.name }))
const look = computed(() => lookOf({ ...base.value, shape: shape.value, color: color.value }))
const now = computed(() => parseColor(look.value.color))
const setFamily = (family: string) => { color.value = colorKey(family, now.value?.shade ?? 1) }
</script>

<template>
  <fieldset>
    <legend>모양</legend>
    <div class="shapes">
      <button v-for="s in shapesOf(kind, group)" :key="s.key" type="button" :aria-pressed="look.shape === s.key" @click="shape = s.key">
        <ProductArt :item="{ ...base, shape: s.key, color: look.color }" :src="null" /><span>{{ s.label }}</span>
      </button>
    </div>
  </fieldset>
  <fieldset v-if="hasColors(group)">
    <legend>색</legend>
    <div class="swatches">
      <button v-for="(f, key) in FAMILIES" :key="key" type="button" :aria-pressed="now?.family === key" @click="setFamily(String(key))"><i :style="{ background: f.hex[1] }" /><span>{{ f.label }}</span></button>
    </div>
    <div v-if="now" class="seg full shades" role="group" aria-label="색의 진하기">
      <button v-for="(label, i) in SHADES" :key="label" type="button" :aria-pressed="now.shade === i" @click="color = colorKey(now.family, i)"><i :style="{ background: FAMILIES[now.family]!.hex[i] }" />{{ label }}</button>
    </div>
  </fieldset>
</template>
