import type { Entry, Expense, Feedback, Income, New, Recurring, RecurringInput, Settings, StockItem } from '~/utils/types'

export type Sheet =
  | { kind: 'expense', item?: Expense }
  | { kind: 'recurring', item?: Recurring }
  | { kind: 'income', item?: Income }
  /** 모은 돈. 매달 자동으로 적는 것은 auto 에 들어온다. */
  | { kind: 'saving', item?: Expense, auto?: Recurring }
  | { kind: 'budget' }
  | { kind: 'workplace' }
  | { kind: 'feedback', item: Feedback }
  | { kind: 'menu' }
  | { kind: 'nav-order' }
  | { kind: 'stock-kinds' }
  | { kind: 'stock-add', stock: string, group?: string }
  | { kind: 'stock-item', item: StockItem }
  | { kind: 'wish', stock?: string, group?: string }

const TRASH_DAYS = 30

function createStore() {
  const { repo } = useBackend()
  const today = ref(todayIso())
  const months = ref<Record<string, Expense[]>>({})
  const recurring = ref<Recurring[]>([])
  const savings = ref<Expense[]>([])
  /** 데이트, 돌려받은 돈, 모은 돈, 몇 개월마다를 쓸 수 있는지 */
  const upgraded = ref(false)
  const incomes = ref<Income[]>([])
  const settings = ref<Settings | null>(null)
  const ready = ref(false)
  const loadError = ref('')
  const sheet = ref<Sheet | null>(null)
  /** 홈에서 고른 날짜. 새 지출의 날짜로 쓰고, 홈을 떠나면 비운다. */
  const pickedDay = ref('')
  const toast = ref<{ text: string, undo?: () => Promise<void> } | null>(null)

  const thisMonth = computed(() => monthOf(today.value))
  const payments = computed(() => recurring.value.filter(r => r.kind !== 'saving'))
  const savingPlans = computed(() => recurring.value.filter(r => r.kind === 'saving'))
  const activeRecurring = computed(() => payments.value.filter(r => isActive(r, today.value)))
  const activeSavings = computed(() => savingPlans.value.filter(r => isActive(r, today.value)))
  const entriesOf = (ym: string) => monthEntries(ym, months.value[ym] ?? [], payments.value, today.value)
  const savingsOf = (ym: string) => monthEntries(ym, savings.value, savingPlans.value, today.value)

  let timer: ReturnType<typeof setTimeout> | undefined
  function say(text: string, undo?: () => Promise<void>) {
    clearTimeout(timer)
    toast.value = { text, undo }
    timer = setTimeout(() => { toast.value = null }, 6000)
  }
  async function undoLast() {
    const undo = toast.value?.undo
    toast.value = null
    try { await undo?.() }
    catch (e) { say(errorText(e)) }
  }

  async function loadMonth(ym: string) { months.value[ym] = await repo.expenses(firstOf(ym), lastOf(ym)) }
  const loadSavings = async () => { savings.value = await repo.savings() }
  const loadUpgraded = async () => { upgraded.value = await repo.upgraded() }
  const loadIncomes = async () => { incomes.value = await repo.incomes() }
  const loadRecurring = async () => { recurring.value = await repo.recurring() }
  const loadSettings = async () => { settings.value = await repo.settings() }

  /** 저장은 끝났는데 다시 읽기만 실패한 경우. 입력창에 오류를 띄우면 두 번 저장하게 되므로 화면 위에 알린다. */
  async function reload(...jobs: Promise<void>[]) {
    try { await Promise.all(jobs) }
    catch (e) { loadError.value = errorText(e) }
  }

  /** 화면을 열 때와 앱으로 돌아올 때 부른다. 다른 기기에서 쓴 내용도 이때 들어온다. */
  async function refresh() {
    today.value = todayIso()
    const want = new Set([...Object.keys(months.value), thisMonth.value, addMonths(thisMonth.value, -1)])
    try {
      await Promise.all([...[...want].map(loadMonth), loadUpgraded(), loadSavings(), loadIncomes(), loadRecurring(), loadSettings()])
      loadError.value = ''
      ready.value = true
    }
    catch (e) { loadError.value = errorText(e) }
  }
  async function start() {
    await refresh()
    if (ready.value) await repo.purge(new Date(Date.now() - TRASH_DAYS * 864e5).toISOString()).catch(() => {})
  }
  async function openMonth(ym: string) {
    const need = [ym, addMonths(ym, -1)].filter(m => !months.value[m])
    try { await Promise.all(need.map(loadMonth)) }
    catch (e) { say(errorText(e)) }
  }
  function reset() {
    months.value = {}
    recurring.value = []
    savings.value = []
    upgraded.value = false
    incomes.value = []
    settings.value = null
    ready.value = false
    sheet.value = toast.value = null
    useHousing().reset()
    useMembers().reset()
    useFeedback().reset()
    useStock().reset()
  }

  async function saveExpense(x: New<Expense>, oldDate?: string) {
    await repo.saveExpense(x)
    await reload(...x.kind === 'saving' ? [loadSavings()] : [...new Set([monthOf(x.spent_on), monthOf(oldDate ?? x.spent_on)])].map(loadMonth))
    say(`${x.name} ${won(x.amount)} 저장했어요`)
  }
  async function removeExpense(x: Expense) {
    const set = async (gone: boolean) => { await repo.setDeleted('expenses', x.id, gone); await reload(x.kind === 'saving' ? loadSavings() : loadMonth(monthOf(x.spent_on))) }
    await set(true)
    say(`${x.name} 삭제했어요`, () => set(false))
  }
  async function saveRecurring(x: RecurringInput, id?: string, kind: 'spend' | 'saving' = 'spend') {
    if (id) await repo.changeRecurring(id, x, firstOf(thisMonth.value))
    else await repo.addRecurring({ ...x, kind, starts_on: firstOf(thisMonth.value), ends_on: null })
    await reload(loadRecurring())
    say(`${x.name} ${everyLabel(x.every)} ${x.day}일로 저장했어요`)
  }
  async function removeRecurring(x: Recurring) {
    const end = async (d: string | null) => { await repo.endRecurring(x.id, d); await reload(loadRecurring()) }
    await end(addDays(today.value, -1))
    say(x.kind === 'saving' ? `${x.name} 자동으로 적기를 껐어요` : `${x.name} 결제를 끝냈어요`, () => end(x.ends_on))
  }
  async function saveIncome(x: New<Income>) {
    await repo.saveIncome(x)
    await reload(loadIncomes())
    say(`${x.name} ${won(x.amount)} 저장했어요`)
  }
  async function removeIncome(x: Income) {
    const set = async (gone: boolean) => { await repo.setDeleted('incomes', x.id, gone); await reload(loadIncomes()) }
    await set(true)
    say(`${x.name} 삭제했어요`, () => set(false))
  }
  async function receiveIncome(x: Income) {
    const set = async (pending: boolean, received_on: string) => {
      const { created_at: _c, deleted_at: _d, ...rest } = x
      await repo.saveIncome({ ...rest, pending, received_on })
      await reload(loadIncomes())
    }
    try {
      await set(false, today.value)
      say(`${x.name} ${won(x.amount)} 받았어요`, () => set(true, x.received_on))
    }
    catch (e) { say(errorText(e)) }
  }
  async function saveBudget(budget: number) {
    await repo.saveSettings({ budget })
    await reload(loadSettings())
    say('예산을 바꿨어요')
  }
  function openEntry(e: Entry) {
    if (e.recurringId) {
      const item = recurring.value.find(r => r.id === e.recurringId)
      if (item && isActive(item, today.value)) sheet.value = item.kind === 'saving' ? { kind: 'saving', auto: item } : { kind: 'recurring', item }
      else if (item?.kind === 'saving') say('지금은 끈 자동 기록이에요. 지난 기록은 그대로 남아요')
      else say('지난 정기결제 기록이에요. 지금 내는 결제는 정기결제 목록에서 고칠 수 있어요')
    }
    else {
      const saved = savings.value.find(x => x.id === e.id)
      const item = months.value[monthOf(e.date)]?.find(x => x.id === e.id)
      if (saved) sheet.value = { kind: 'saving', item: saved }
      else if (item) sheet.value = { kind: 'expense', item }
    }
  }

  return {
    repo, today, thisMonth, months, recurring, activeRecurring, activeSavings, upgraded, incomes, settings, ready, loadError, sheet, pickedDay, toast,
    entriesOf, savingsOf, say, undoLast, refresh, start, openMonth, reset, loadSettings, closeSheet: () => { sheet.value = null },
    saveExpense, removeExpense, saveRecurring, removeRecurring, saveIncome, removeIncome, receiveIncome, saveBudget, openEntry,
  }
}

let store: ReturnType<typeof createStore> | null = null
export const useStore = () => (store ??= createStore())
