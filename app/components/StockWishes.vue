<script setup lang="ts">
import type { Wish } from '~/utils/types'

const store = useStore()
const stock = useStock()
const busy = ref(false)
const run = async (job: Promise<void>) => {
  busy.value = true
  try { await job }
  catch (e) { store.say(e instanceof FormError ? e.message : errorText(e)) }
  finally { busy.value = false }
}
const left = (w: Wish) => waitLeft(w, store.today.value)
</script>

<template>
  <section class="card">
    <div class="head"><h2>{{ stock.pending.value.length ? `고민하는 것 ${stock.pending.value.length}개` : '고민 목록' }}</h2></div>
    <div class="acorns pc"><svg aria-hidden="true"><use href="#i-acorn" /></svg><div><span>안 사고 모은 돈</span><b>{{ won(stock.saved.value) }}</b></div></div>
    <ul class="lines">
      <li v-for="w in stock.pending.value" :key="w.id" class="wish">
        <div class="row">
          <span class="m"><b>{{ w.name }}</b><span>{{ ownText(stock.items.value, w.kind, w.category, w.name) }}</span></span>
          <span class="when"><b class="num">{{ won(w.price) }}</b><i class="chip" :class="{ over: left(w) <= 0 }">{{ left(w) > 0 ? `${left(w)}일 남음` : `${WAIT_DAYS}일 지남` }}</i></span>
        </div>
        <div class="act">
          <button class="btn" :disabled="busy" @click="run(stock.skip(w))">안 살래요</button><button class="btn soft" :disabled="busy" @click="run(stock.buy(w))">샀어요</button>
          <button class="step" :disabled="busy" :aria-label="`${w.name} 지우기`" @click="run(stock.removeWish(w))"><AppIcon name="trash" /></button>
        </div>
      </li>
    </ul>
    <p v-if="!stock.pending.value.length" class="none">사고 싶은 것을 적어 두면 {{ WAIT_DAYS }}일 동안 고민할 수 있어요</p>
  </section>
</template>
