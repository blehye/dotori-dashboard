import type { Notice } from '#shared/notices'

export type ExpenseCategory = 'food' | 'cafe' | 'deli' | 'bus' | 'bag' | 'beauty' | 'life' | 'fun' | 'stay' | 'etc' | 'tel' | 'sub' | 'home' | 'event'
export type SavingCategory = 'deposit' | 'isa' | 'pension' | 'other'
export type IncomeCategory = 'work' | 'sell' | 'post' | 'part' | 'other'

/** kind 가 없으면 쓴 돈(spend). refund 는 돌려받아서 쓴 돈에서 빼는 돈, saving 은 적금처럼 모은 돈. dating 은 데이트로 쓴 돈 */
export type ExpenseKind = 'spend' | 'refund' | 'saving'
export interface Expense { id: string, spent_on: string, name: string, amount: number, category: string, kind?: ExpenseKind, dating?: boolean, created_at?: string, deleted_at?: string | null }
/** every 는 몇 개월마다 내는지(없으면 매달), anchor 는 내는 달 가운데 하나의 1일. kind 가 saving 이면 매달 모으는 돈 */
export interface Recurring { id: string, name: string, amount: number, category: string, day: number, starts_on: string, ends_on: string | null, every?: number, anchor?: string | null, kind?: 'spend' | 'saving', created_at?: string }
export interface Income { id: string, received_on: string, name: string, gross: number, amount: number, withheld: boolean, pending: boolean, category: string, created_at?: string, deleted_at?: string | null }
export interface Settings { budget: number | null, last_backup_at: string | null, created_at?: string }

/** 청약 화면에서 내가 정한 것. workplace 는 '서울 중구' 같은 시군구 이름 */
export interface HousingPrefs { workplace: string | null, saved: Notice[] }

/** 창고의 물건. 화장품처럼 분류가 있는 종류는 하나씩 따로 적고, 나머지는 qty 로 센다. expires 는 'YYYY-MM', keep_one 은 하나만 있으면 되는 물건 */
export interface StockItem { id: string, kind: string, category: string | null, name: string, qty: number, expires: string | null, fresh: boolean, keep_one: boolean, created_at: string, /** 직접 고른 모양과 색. 없으면 이름으로 짐작한다 */ shape?: string | null, color?: string | null, /** 내 사진의 id */ photo?: string | null }
/** 물건에 붙인 내 사진. data 는 작게 줄인 JPEG 의 data URL */
export interface StockPhoto { id: string, item_id: string, data: string }
/** 사고 싶은 것. bought 가 null 이면 아직 고민하는 중 */
export interface Wish { id: string, kind: string, category: string | null, name: string, price: number, bought: boolean | null, created_at: string }
/** nav 는 메뉴 순서(주소 목록), kinds 는 창고에 넣기로 고른 종류. 아직 정하지 않았으면 null */
export interface AppPrefs { nav: string[] | null, kinds: string[] | null }
export interface Stock { items: StockItem[], wishes: Wish[], prefs: AppPrefs, /** 백업 파일에만 들어간다 */ photos?: StockPhoto[] }

export type MemberStatus = 'pending' | 'approved' | 'rejected'
export interface Member { user_id: string, username: string, status: MemberStatus, is_admin: boolean, created_at: string }

export type FeedbackKind = 'bother' | 'wish' | 'ask'
export type FeedbackStatus = 'new' | 'doing' | 'done'
/** 의견 한 건. username 은 보낸 사람, screen 과 device 는 문제를 찾을 때 참고하는 값이다. */
export interface Feedback { id: string, user_id: string, username: string, kind: FeedbackKind, body: string, screen: string, device: string, status: FeedbackStatus, reply: string | null, created_at: string }

export type New<T> = Omit<T, 'id' | 'created_at' | 'deleted_at'> & { id?: string }
export type TrashTable = 'expenses' | 'incomes'

/** 고칠 수 있는 정기결제 내용 */
export type RecurringInput = Pick<Recurring, 'name' | 'amount' | 'category' | 'day' | 'every' | 'anchor'>

/** 가계부 한 줄. 돌려받은 돈은 amount 가 0보다 작다. 정기결제에서 자동으로 만들어진 줄은 recurringId 와 every 가 있다. */
export interface Entry { id: string, date: string, name: string, amount: number, category: string, dating?: boolean, recurringId?: string, every?: number }

export interface Backup { app: 'dotori-dashboard', version: 1, exportedAt: string, expenses: Expense[], recurring: Recurring[], incomes: Income[], settings: Settings | null, housing?: HousingPrefs | null, stock?: Stock | null }

/** 저장소. Supabase 와 예시 데이터가 같은 모양을 쓴다. */
export interface Repo {
  /** 데이트, 돌려받은 돈, 모은 돈을 저장할 수 있는지. schema.sql 을 다시 실행하기 전이면 false */
  upgraded(): Promise<boolean>
  /** 쓴 돈과 돌려받은 돈 */
  expenses(from: string, to: string): Promise<Expense[]>
  /** 모은 돈 전부 */
  savings(): Promise<Expense[]>
  saveExpense(x: New<Expense>): Promise<void>
  incomes(): Promise<Income[]>
  saveIncome(x: New<Income>): Promise<void>
  recurring(): Promise<Recurring[]>
  addRecurring(x: New<Recurring>): Promise<void>
  /** from(달의 1일)부터 새 값을 쓴다. 그 전 기록은 바뀌지 않는다. */
  changeRecurring(id: string, x: RecurringInput, from: string): Promise<void>
  endRecurring(id: string, endsOn: string | null): Promise<void>
  setDeleted(table: TrashTable, id: string, deleted: boolean): Promise<void>
  trash(): Promise<{ expenses: Expense[], incomes: Income[] }>
  purge(before: string): Promise<void>
  settings(): Promise<Settings>
  saveSettings(x: Partial<Settings>): Promise<void>
  /** 청약용 표를 아직 만들지 않았으면 null */
  housing(): Promise<HousingPrefs | null>
  saveWorkplace(area: string | null): Promise<void>
  saveNotice(n: Notice): Promise<void>
  unsaveNotice(key: string): Promise<void>
  /** 창고와 메뉴 순서용 표를 아직 만들지 않았으면 null */
  stock(): Promise<Stock | null>
  /** 새 물건은 더하고, 있던 물건(같은 id)은 바꾼다. */
  saveItems(list: StockItem[]): Promise<void>
  photos(ids: string[]): Promise<StockPhoto[]>
  /** 새 사진을 넣고, 같은 물건의 예전 사진은 지운다. data 가 없으면 지우기만 한다. */
  savePhoto(item: string, photo: StockPhoto | null): Promise<void>
  removeItem(id: string): Promise<void>
  saveWish(x: Wish): Promise<void>
  removeWish(id: string): Promise<void>
  savePrefs(x: Partial<AppPrefs>): Promise<void>
  /** 관리자는 모두의 의견, 다른 사람은 내 의견만 받는다. 의견 표를 아직 만들지 않았으면 null */
  feedback(): Promise<Feedback[] | null>
  sendFeedback(x: Pick<Feedback, 'kind' | 'body' | 'screen' | 'device'>): Promise<void>
  answerFeedback(id: string, status: FeedbackStatus, reply: string): Promise<void>
  exportAll(): Promise<Backup>
  importAll(b: Backup): Promise<void>
}
