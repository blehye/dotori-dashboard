import type { Backup, Expense, Feedback, HousingPrefs, Income, Recurring, Repo, Settings, Stock } from './types'
import { addDays, addMonths, dayInMonth, firstOf, lastDay, monthOf, parseIso, todayIso } from './dates'
import { afterWithholding } from './money'

// Supabase 를 연결하기 전에 둘러보는 예시 데이터. 이 브라우저에만 저장된다.
const KEY = 'dotori-dashboard-demo'
export const DEMO_ME = 'demo-me'
interface Db { expenses: Expense[], recurring: Recurring[], incomes: Income[], settings: Settings, housing?: HousingPrefs, feedback?: Feedback[], stock?: Stock }

function seed(): Db {
  const today = todayIso(), ym = monthOf(today), now = new Date().toISOString()
  let r = 7, n = 0
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  const id = () => `demo-${++n}`
  const pick = (l: string[], x: number) => l[Math.floor(x * l.length)]!
  const expenses: Expense[] = []
  for (const m of [addMonths(ym, -2), addMonths(ym, -1), ym]) {
    for (let i = 1; i <= lastDay(m); i++) {
      const spent_on = dayInMonth(m, i), a = rnd(), b = rnd(), c = rnd()
      if (spent_on > today) continue
      const add = (name: string, amount: number, category: string) => expenses.push({ id: id(), spent_on, name, amount, category, created_at: now, deleted_at: null })
      if (parseIso(spent_on).getDay() % 6) {
        add(pick(['김밥과 라면', '백반', '돈가스', '쌀국수'], a), 8000 + Math.floor(a * 8) * 500, 'food')
        if (b > 0.35) add('아메리카노', 4500, 'cafe')
      }
      else if (a > 0.3) add(pick(['마트 장보기', '파스타'], b), 17000 + Math.floor(b * 20) * 500, 'food')
      if (a > (m === ym ? 0.62 : 0.78)) add(pick(['치킨', '떡볶이', '족발'], c), 16000 + Math.floor(c * 16) * 500, 'deli')
      if (c > 0.88) add(pick(['겨울 양말', '책 한 권', '티셔츠'], a), 12000 + Math.floor(a * 36) * 500, 'bag')
      if (i === 13) add('영화', 15000, 'fun')
      if (i === 17) add('머리 자르기', 25000, 'beauty')
      if (b < 0.13) add(pick(['세탁 세제', '약국', '샴푸'], c), 6000 + Math.floor(c * 14) * 500, 'life')
    }
  }
  const recurring = ([['유튜브 프리미엄', 14900, 'sub', 5], ['클로드 프로', 30000, 'sub', 27], ['휴대폰 요금', 33000, 'tel', 25], ['교통 정기권', 62000, 'bus', 3]] as const)
    .map(([name, amount, category, day]) => ({ id: id(), name, amount, category, day, starts_on: firstOf(addMonths(ym, -5)), ends_on: null }))
  const incomes: Income[] = []
  for (let k = 5; k >= 0; k--) {
    const m = addMonths(ym, -k), clamp = (d: string) => d > today ? today : d
    incomes.push({ id: id(), received_on: clamp(dayInMonth(m, 4)), name: '중고 책 판매', gross: 18000 + k * 2000, amount: 18000 + k * 2000, withheld: false, pending: false, category: 'sell', deleted_at: null })
    incomes.push({ id: id(), received_on: clamp(dayInMonth(m, 12)), name: '블로그 원고', gross: 120000, amount: afterWithholding(120000), withheld: true, pending: false, category: 'post', deleted_at: null })
  }
  incomes.push({ id: id(), received_on: addDays(today, 6), name: '상세페이지 디자인', gross: 250000, amount: afterWithholding(250000), withheld: true, pending: true, category: 'work', deleted_at: null })
  return { expenses, recurring, incomes, settings: { budget: 800000, last_backup_at: null, created_at: now } }
}

/** 관리자가 보는 모습을 둘러볼 수 있게 다른 사람이 보낸 의견도 넣어 둔다. */
function seedFeedback(): Feedback[] {
  const at = (days: number) => new Date(Date.now() - days * 864e5).toISOString()
  return [
    { id: 'demo-f1', user_id: 'friend-1', username: 'saessak', kind: 'wish', body: '가계부에서 지난달이랑 이번 달을 나란히 비교해 보고 싶어요.', screen: '가계부', device: '안드로이드, Chrome, 앱으로 열기, 412×915', status: 'new', reply: null, created_at: at(0) },
    { id: 'demo-f2', user_id: 'friend-2', username: 'daramjwi', kind: 'bother', body: '지출을 입력할 때 분류 글자가 작아서 잘 안 보여요.', screen: '홈', device: '아이폰, Safari, 390×844', status: 'doing', reply: '글자를 키우고 있어요. 이번 주 안에 바꿀게요.', created_at: at(2) },
    { id: 'demo-f3', user_id: DEMO_ME, username: '나', kind: 'ask', body: '백업 파일은 어디에 저장되나요?', screen: '설정', device: '맥, Safari, 1440×900', status: 'done', reply: '기기의 다운로드 폴더에 저장돼요.', created_at: at(5) },
  ]
}

function seedStock(): Stock {
  const at = (days: number) => new Date(Date.now() - days * 864e5).toISOString(), ym = monthOf(todayIso())
  const base = { expires: null as string | null, fresh: false, keep_one: false }
  const count = (list: string) => list.split(',').map((x) => { const [name = '', n] = x.split(':'); return { ...base, kind: 'need', category: null, name, qty: Number(n) } })
  /** 이름, 이름!(안 뜯음), 이름@2(두 달 뒤까지) */
  const many = (category: string, list: string) => list.split(',').map((x) => {
    const [name = '', until] = x.replace('!', '').split('@')
    return { ...base, kind: 'cosmetic', category, name, qty: 1, fresh: x.includes('!'), expires: until ? addMonths(ym, Number(until)) : null }
  })
  const items = [
    ...count('치약:1,세탁세제:1,주방 세제:1,샴푸:2,바디워시:2,린스:2,휴지:12,화장솜:3,물티슈:4,칫솔:3,수세미:2,욕실 세정제:2,섬유유연제:2,손 세정제:2,키친타월:4,쓰레기봉투:5'),
    ...many('skin', '토너,토너 패드,에센스@1,앰플!,로션,수분 크림,아이크림,선크림@7'),
    ...many('base', '촉촉 쿠션@7,컨실러!,파운데이션,프라이머'),
    ...many('blush', '살구 블러셔,복숭아 블러셔,연한 피치 네모 팩트,진한 피치,베이비 핑크,딸기 우유 네모 팩트,벚꽃,쿨 핑크,말린 장미,로즈 브라운 네모 팩트,라벤더'),
    ...many('lip', '코랄 틴트@2,산호 립스틱,자몽 틴트,연한 코랄 글로스,진한 코랄 립스틱,연어빛 립밤,살구 립스틱,오렌지 틴트,로즈 립스틱,말린 장미,장미 틴트,연한 로즈 글로스,인디 핑크,핑크 립밤@0,누드 립스틱!,베이지 립스틱,모카 틴트,체리 레드,토마토 틴트,와인 립스틱,투명 립밤'),
    ...many('eye', '데일리 팔레트,로즈 팔레트,브라운 마스카라@1,아이라이너,글리터'),
  ].map((x, i) => ({ ...x, id: `demo-s${i}`, created_at: at(90 - i) }))
  const wish = (id: string, kind: string, category: string | null, name: string, price: number, days: number, bought: boolean | null = null) => ({ id, kind, category, name, price, bought, created_at: at(days) })
  return { items, prefs: { nav: null, kinds: null }, wishes: [
    wish('demo-w1', 'need', null, '전동 칫솔', 39000, 1), wish('demo-w2', 'cosmetic', 'lip', '살구 립 틴트', 15000, 4),
    wish('demo-w3', 'need', null, '디퓨저', 28000, 12, false), wish('demo-w4', 'cosmetic', 'eye', '펄 섀도', 22000, 9, false),
  ] }
}

export function demoRepo(): Repo {
  let db: Db
  try { db = JSON.parse(localStorage.getItem(KEY) ?? '') as Db }
  catch { db = seed() }
  const save = () => localStorage.setItem(KEY, JSON.stringify(db))
  const prefs = () => (db.housing ??= { workplace: null, saved: [] })
  const feedback = () => (db.feedback ??= seedFeedback())
  const stock = () => (db.stock ??= seedStock())
  const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T
  const put = <T extends { id: string }>(list: T[], x: Omit<T, 'id'> & { id?: string }) => {
    const old = list.find(y => y.id === x.id)
    if (old) Object.assign(old, x)
    else list.push({ ...x, id: x.id ?? crypto.randomUUID(), created_at: new Date().toISOString() } as unknown as T)
    save()
  }
  return {
    upgraded: async () => true,
    savings: async () => copy(db.expenses.filter(x => !x.deleted_at && x.kind === 'saving')),
    expenses: async (from, to) => copy(db.expenses.filter(x => !x.deleted_at && x.kind !== 'saving' && x.spent_on >= from && x.spent_on <= to)),
    saveExpense: async x => put(db.expenses, x),
    incomes: async () => copy(db.incomes.filter(x => !x.deleted_at).sort((a, b) => b.received_on.localeCompare(a.received_on))),
    saveIncome: async x => put(db.incomes, x),
    recurring: async () => copy(db.recurring),
    addRecurring: async x => put(db.recurring, x),
    async changeRecurring(id, x, from) {
      const old = db.recurring.find(r => r.id === id)
      if (!old) throw new Error('recurring not found')
      if (old.starts_on >= from) return put(db.recurring, { ...old, ...x })
      old.ends_on = addDays(from, -1)
      put(db.recurring, { ...x, kind: old.kind, starts_on: from, ends_on: null })
    },
    async endRecurring(id, ends_on) { db.recurring.find(r => r.id === id)!.ends_on = ends_on; save() },
    async setDeleted(table, id, deleted) {
      const row = (db[table] as (Expense | Income)[]).find(x => x.id === id)
      if (row) row.deleted_at = deleted ? new Date().toISOString() : null
      save()
    },
    trash: async () => copy({ expenses: db.expenses.filter(x => x.deleted_at), incomes: db.incomes.filter(x => x.deleted_at) }),
    async purge(before) {
      const keep = (x: { deleted_at?: string | null }) => !x.deleted_at || x.deleted_at >= before
      db.expenses = db.expenses.filter(keep); db.incomes = db.incomes.filter(keep); save()
    },
    settings: async () => copy(db.settings),
    async saveSettings(x) { Object.assign(db.settings, x); save() },
    housing: async () => copy(prefs()),
    async saveWorkplace(area) { prefs().workplace = area; save() },
    async saveNotice(n) { prefs().saved = [...prefs().saved.filter(x => x.key !== n.key), n]; save() },
    async unsaveNotice(key) { prefs().saved = prefs().saved.filter(x => x.key !== key); save() },
    stock: async () => copy(stock()),
    async saveItems(list) { for (const x of list) put(stock().items, x) },
    photos: async ids => copy((stock().photos ?? []).filter(x => ids.includes(x.id))),
    async savePhoto(item, photo) { stock().photos = [...(stock().photos ?? []).filter(x => x.item_id !== item), ...(photo ? [photo] : [])]; save() },
    async removeItem(id) { stock().items = stock().items.filter(x => x.id !== id); stock().photos = stock().photos?.filter(x => x.item_id !== id); save() },
    async saveWish(x) { put(stock().wishes, x) },
    async removeWish(id) { stock().wishes = stock().wishes.filter(x => x.id !== id); save() },
    async savePrefs(x) { Object.assign(stock().prefs, x); save() },
    feedback: async () => copy(feedback()),
    async sendFeedback(x) {
      feedback().unshift({ ...x, id: crypto.randomUUID(), user_id: DEMO_ME, username: '나', status: 'new', reply: null, created_at: new Date().toISOString() })
      save()
    },
    async answerFeedback(id, status, reply) { Object.assign(feedback().find(f => f.id === id)!, { status, reply: reply.trim() || null }); save() },
    async exportAll(): Promise<Backup> {
      const { feedback: _, ...mine } = db
      return copy({ app: 'dotori-dashboard', version: 1, exportedAt: new Date().toISOString(), ...mine })
    },
    async importAll(b) {
      for (const x of b.expenses) put(db.expenses, x)
      for (const x of b.recurring) put(db.recurring, x)
      for (const x of b.incomes) put(db.incomes, x)
      if (b.settings) db.settings.budget = b.settings.budget
      if (b.housing) db.housing = b.housing
      if (b.stock) {
        for (const x of b.stock.items) put(stock().items, x)
        for (const x of b.stock.photos ?? []) stock().photos = [...(stock().photos ?? []).filter(y => y.item_id !== x.item_id), x]
        for (const x of b.stock.wishes) put(stock().wishes, x)
        stock().prefs = b.stock.prefs
      }
      save()
    },
  }
}
