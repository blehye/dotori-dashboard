<script setup lang="ts">
const store = useStore()
const housing = useHousing()
const { feed, notices, savedKeys, workplace, needsSetup, loading, error } = housing
const { demo } = useBackend()
onMounted(housing.load)

const region = ref('전체'), type = ref('전체'), sort = ref('close')
const hideSpecial = ref(true), onlySaved = ref(false)
const types = computed(() => ['전체', ...new Set(notices.value.map(n => n.type))])
const ORDER = ['서울', '경기', '인천', '전국']
const LATE = '9999'
const list = computed(() => notices.value
  .filter(n => (region.value === '전체' || n.region === region.value || n.region === '전국')
    && (type.value === '전체' || n.type === type.value)
    && (onlySaved.value ? savedKeys.value.has(n.key) : !housing.isPast(n) && !(hideSpecial.value && n.special)))
  .map(n => ({ n, km: housing.kmOf(n) ?? Infinity, past: housing.isPast(n) ? 1 : 0 }))
  .sort((a, b) => a.past - b.past
    || (sort.value === 'near' && a.km !== b.km ? a.km - b.km : 0)
    || (sort.value === 'region' ? ORDER.indexOf(a.n.region) - ORDER.indexOf(b.n.region) : 0)
    || (sort.value === 'new' ? (b.n.posted ?? '').localeCompare(a.n.posted ?? '') : 0)
    || (a.n.closes ?? LATE).localeCompare(b.n.closes ?? LATE)
    || (b.n.posted ?? '').localeCompare(a.n.posted ?? ''))
  .map(x => x.n))
const hidden = computed(() => hideSpecial.value && !onlySaved.value ? notices.value.filter(n => n.special && !housing.isPast(n)).length : 0)

const byState = (s: string) => Object.entries(feed.value?.sources ?? {}).filter(([, v]) => v === s).map(([k]) => k).join(', ')
const failed = computed(() => byState('failed')), noKey = computed(() => byState('no-key')), fine = computed(() => byState('ok'))
const at = computed(() => feed.value ? new Date(feed.value.fetchedAt).toLocaleString('ko-KR', { month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '')

const TERMS = [
  ['행복주택', '대학생, 청년, 신혼부부 등을 위해 주변 시세보다 저렴하게 빌려주는 공공임대주택이에요.'],
  ['청년안심주택', '서울시가 역 주변 등에 공급하는 청년·신혼부부용 임대주택이에요. 공공임대와 민간임대로 나뉘고, 조건과 가격이 서로 달라요.'],
  ['매입임대', 'LH나 SH 같은 기관이 이미 있는 집을 사들여 시세보다 싸게 빌려주는 방식이에요.'],
  ['국민임대', '소득이 일정 기준 이하인 무주택 가구가 오래 살 수 있도록 빌려주는 공공임대주택이에요.'],
  ['예비입주자', '지금 빈 집이 없어도 순번을 받아 두고, 자리가 나면 차례대로 들어가는 사람이에요.'],
  ['무주택세대구성원', '같은 세대에 속한 사람 모두 집이 없는 경우를 말해요. 누구까지 포함하는지는 공고문에서 확인해야 해요.'],
] as const
const SITES = [
  ['청년안심주택', '민간임대 공고는 여기에서만 볼 수 있어요', 'https://soco.seoul.go.kr/youth/main/main.do'],
  ['서울주거포털', '청년월세지원 등 주거비 지원', 'https://housing.seoul.go.kr'],
  ['LH청약플러스', 'LH 행복주택, 매입임대', 'https://apply.lh.or.kr'],
  ['SH 인터넷청약시스템', 'SH 행복주택, 매입임대, 장기안심주택', 'https://www.i-sh.co.kr/app/index.do'],
  ['마이홈포털', '전국 공공임대 공고', 'https://www.myhome.go.kr'],
  ['청약홈', '아파트 청약', 'https://www.applyhome.co.kr'],
] as const
</script>

<template>
  <div class="top">
    <div>
      <h1>청약</h1>
      <p v-if="demo" class="sub">아래 공고는 모두 지어낸 예시예요</p>
      <p v-else-if="fine" class="sub">{{ fine }}에서 {{ at }}에 가져왔어요</p>
    </div>
    <div class="btns">
      <a class="btn soft" style="background:#fff;text-decoration:none" :href="SITES[0][2]" target="_blank" rel="noopener">청년안심주택</a>
      <a class="btn soft" style="background:#fff;text-decoration:none" :href="SITES[1][2]" target="_blank" rel="noopener">월세지원</a>
    </div>
  </div>
  <p v-if="error" class="warn" role="alert"><span>{{ error }}</span><button class="btn soft" @click="housing.load()">다시 불러오기</button></p>
  <p v-if="failed" class="warn"><span>{{ failed }} 공고는 지금 불러오지 못했어요. 아래 공식 사이트에서 확인해 주세요.</span></p>
  <p v-if="noKey" class="warn"><span>공공데이터포털 인증키를 넣으면 {{ noKey }} 공고도 함께 보여요. 방법은 설치 안내에 있어요.</span></p>
  <p v-if="needsSetup" class="warn"><span>관심 공고와 직장 위치를 저장하려면 데이터베이스 설정(SQL)을 한 번 더 실행해 주세요.</span></p>

  <section class="card filter">
    <div class="pills" role="group" aria-label="지역"><button v-for="r in ['전체', '서울', '경기', '인천']" :key="r" :aria-pressed="region === r" @click="region = r">{{ r }}</button></div>
    <div class="pills" role="group" aria-label="유형"><button v-for="t in types" :key="t" :aria-pressed="type === t" @click="type = t">{{ t }}</button></div>
    <div class="bot">
      <label class="sw"><input v-model="hideSpecial" type="checkbox">신혼부부, 고령자 등 전용 공고 숨기기</label>
      <label class="sw"><input v-model="onlySaved" type="checkbox">관심 공고만</label>
      <select v-model="sort" aria-label="정렬">
        <option value="close">마감 빠른 순</option><option value="new">새 공고 먼저</option><option value="region">서울 먼저</option>
        <option v-if="workplace" value="near">직장에서 가까운 순</option>
      </select>
    </div>
  </section>
  <div class="head" style="margin:0">
    <b>공고 {{ list.length }}개{{ hidden ? ` (숨긴 전용 공고 ${hidden}개)` : '' }}</b>
    <button class="link" style="gap:6px" @click="store.sheet.value = { kind: 'workplace' }"><AppIcon name="pin" />{{ workplace ? `직장: ${workplace}` : '직장 위치 설정하기' }}</button>
  </div>
  <div class="homes"><NoticeCard v-for="n in list" :key="n.key + n.url" :notice="n" /></div>
  <p v-if="!list.length" class="card empty">{{ loading ? '공고를 불러오는 중이에요' : onlySaved ? '하트를 누른 공고가 여기에 모여요' : '조건에 맞는 공고가 없어요. 지역이나 유형을 바꿔 보세요' }}</p>
  <p class="sub">신청 자격과 정확한 날짜는 꼭 공고 원문에서 확인해 주세요. SH 공고는 접수 기간을 본문에서 읽어 와서, 확실하지 않으면 비워 둬요.</p>

  <section class="card">
    <div class="head"><h2>쉬운 용어 설명</h2></div>
    <div class="terms"><details v-for="[name, about] in TERMS" :key="name"><summary>{{ name }}</summary><p>{{ about }}</p></details></div>
  </section>
  <section class="card">
    <div class="head"><h2>공식 사이트 바로가기</h2></div>
    <div class="sites"><a v-for="[name, about, url] in SITES" :key="url" :href="url" target="_blank" rel="noopener">{{ name }}<span>{{ about }}</span></a></div>
  </section>
</template>
