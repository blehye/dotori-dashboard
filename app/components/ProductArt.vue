<script setup lang="ts">
// 제품 하나의 모습. 내 사진이 있으면 사진을, 없으면 그림을 보여준다. 크기는 CSS 의 --art(그림 전체 높이)로 정한다.
import type { Looks } from '~/utils/stock-look'

const props = defineProps<{ item: Looks & { photo?: string | null }, /** 아직 저장하지 않은 사진 */ src?: string | null }>()
const { photos } = useStock()
const photo = computed(() => props.src === undefined ? photos.value[props.item.photo ?? ''] : props.src)
const look = computed(() => lookOf(props.item))
const top = computed(() => artTop(look.value.shape))
</script>

<template>
  <img v-if="photo" class="art" :class="{ flat: top }" :src="photo" alt="">
  <svg v-else class="art" :class="{ flat: top }" :viewBox="`0 ${top} 64 ${96 - top}`" aria-hidden="true"><path v-for="([d, fill], i) in artOf(look.shape, look.hex)" :key="i" :d="d" :fill="fill" /></svg>
</template>
