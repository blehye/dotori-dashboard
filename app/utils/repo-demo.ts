import type { Backup, Expense, HousingPrefs, Income, Recurring, Repo, Settings } from './types'
import { addDays, addMonths, dayInMonth, firstOf, lastDay, monthOf, parseIso, todayIso } from './dates'
import { afterWithholding } from './money'

// Supabase 를 연결하기 전에 둘러보는 예시 데이터. 이 브라우저에만 저장된다.
const KEY = 'dotori-dashboard-demo'
interface Db { expenses: Expense[], recurring: Recurring[], incomes: Income[], settings: Settings, housing?: HousingPrefs }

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
      else if (a > 0.3) add(pick(['마트 장보기', '치킨', '파스타'], b), 17000 + Math.floor(b * 20) * 500, 'food')
      if (c > 0.88) add(pick(['겨울 양말', '책 한 권', '티셔츠'], a), 12000 + Math.floor(a * 36) * 500, 'bag')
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

export function demoRepo(): Repo {
  let db: Db
  try { db = JSON.parse(localStorage.getItem(KEY) ?? '') as Db }
  catch { db = seed() }
  const save = () => localStorage.setItem(KEY, JSON.stringify(db))
  const prefs = () => (db.housing ??= { workplace: null, saved: [] })
  const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T
  const put = <T extends { id: string }>(list: T[], x: Omit<T, 'id'> & { id?: string }) => {
    const old = list.find(y => y.id === x.id)
    if (old) Object.assign(old, x)
    else list.push({ ...x, id: x.id ?? crypto.randomUUID(), created_at: new Date().toISOString() } as unknown as T)
    save()
  }
  return {
    expenses: async (from, to) => copy(db.expenses.filter(x => !x.deleted_at && x.spent_on >= from && x.spent_on <= to)),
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
      put(db.recurring, { ...x, starts_on: from, ends_on: null })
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
    exportAll: async (): Promise<Backup> => copy({ app: 'dotori-dashboard', version: 1, exportedAt: new Date().toISOString(), ...db }),
    async importAll(b) {
      for (const x of b.expenses) put(db.expenses, x)
      for (const x of b.recurring) put(db.recurring, x)
      for (const x of b.incomes) put(db.incomes, x)
      if (b.settings) db.settings.budget = b.settings.budget
      if (b.housing) db.housing = b.housing
      save()
    },
  }
}
