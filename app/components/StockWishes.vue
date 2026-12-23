<script setup lang="ts">
const store = useStore()
const stock = useStock()
const busy = ref(false)
const jar = computed(() => acorns(stock.saved.value))
const run = async (job: Promise<void>) => {
  busy.value = true
  try { await job }
  catch (e) { store.say(e instanceof FormError ? e.message : errorText(e)) }
  finally { busy.value = false }
}
</script>

<template>
  <section class="wishes">
    <div class="head pc"><h2>고민 유리병</h2></div>
    <div class="jarbox"><AcornJar :count="jar.count" /><div><span>안 사고 모은 돈</span><b>{{ won(stock.saved.value) }}</b><span>{{ won(jar.unit) }}에 도토리 하나</span></div></div>
    <ul>
      <li v-for="w in stock.pending.value" :key="w.id" class="wish">
        <ProductArt :item="w" />
        <div>
          <p class="t"><b>{{ w.name }}</b><b class="num">{{ won(w.price) }}</b></p>
          <p class="sub">{{ ownText(stock.items.value, w.kind, w.category, w.name) }}</p>
          <p class="sub">{{ addedOn(w, store.today.value) }}</p>
          <div class="act">
            <button class="btn" :disabled="busy" @click="run(stock.skip(w))">안 살래요</button><button class="btn soft" :disabled="busy" @click="run(stock.buy(w))">샀어요</button>
            <button class="step" :disabled="busy" :aria-label="`${w.name} 지우기`" @click="run(stock.removeWish(w))"><AppIcon name="trash" /></button>
          </div>
        </div>
      </li>
    </ul>
    <p v-if="!stock.pending.value.length" class="none">사고 싶은 것을 적어 두고 천천히 고민해 보세요</p>
  </section>
</template>
