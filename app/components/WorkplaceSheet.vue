<script setup lang="ts">
const store = useStore()
const housing = useHousing()
const names = Object.keys(AREAS)
const area = ref(housing.workplace.value ?? '')
const { busy, error, submit } = useSubmit()
</script>

<template>
  <AppSheet title="직장 위치" @close="store.closeSheet()">
    <form novalidate @submit.prevent="submit(() => housing.setWorkplace(area || null))">
      <label class="fld">직장이 있는 시군구
        <select v-model="area">
          <option value="">정하지 않음</option>
          <optgroup v-for="r in ['서울', '경기', '인천']" :key="r" :label="r">
            <option v-for="n in names.filter(x => x.startsWith(r))" :key="n" :value="n">{{ n }}</option>
          </optgroup>
        </select>
      </label>
      <p class="sub">공고 지역까지의 직선거리를 어림해서 보여줘요. 이 값은 내 데이터베이스에만 저장돼요.</p>
      <p v-if="error" class="err" role="alert">{{ error }}</p>
      <div class="act"><button class="btn" :disabled="busy">저장</button></div>
    </form>
  </AppSheet>
</template>
