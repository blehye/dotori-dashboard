import type { SupabaseClient } from '@supabase/supabase-js'
import type { Notice } from '#shared/notices'
import type { AppPrefs, Backup, Expense, Feedback, HousingPrefs, Income, Recurring, Repo, Settings, Stock, StockItem, Wish } from './types'

const EXPENSE = 'id,spent_on,name,amount,category,created_at,deleted_at'
const INCOME = 'id,received_on,name,gross,amount,withheld,pending,category,created_at,deleted_at'
const RECURRING = 'id,name,amount,category,day,starts_on,ends_on,created_at'
const FEEDBACK = 'id,user_id,kind,body,screen,device,status,reply,created_at'
const ITEM = 'id,kind,category,name,qty,expires,fresh,keep_one,created_at'
const WISH = 'id,kind,category,name,price,bought,created_at'
const PAGE = 1000 // Supabase 가 한 번에 돌려주는 최대 줄 수

type Result<T> = { data: T | null, error: { message: string } | null }

/** 앱은 새 버전인데 schema.sql 을 아직 다시 실행하지 않은 경우 */
export const isMissingTable = (e: unknown) => /could not find the table|does not exist/i.test((e as Error).message)

export async function run<T>(q: PromiseLike<Result<T>>): Promise<T> {
  const { data, error } = await q
  if (error) throw new Error(error.message)
  return data as T
}
async function all<T>(page: (from: number, to: number) => PromiseLike<Result<unknown>>): Promise<T[]> {
  const out: T[] = []
  for (let i = 0; ; i += PAGE) {
    const rows = await run(page(i, i + PAGE - 1)) as T[]
    out.push(...rows)
    if (rows.length < PAGE) return out
  }
}

export function supabaseRepo(db: SupabaseClient): Repo {
  const expenses = (from: string, to: string) => all<Expense>((a, b) => db.from('expenses').select(EXPENSE)
    .is('deleted_at', null).gte('spent_on', from).lte('spent_on', to).order('spent_on').order('id').range(a, b))
  const recurring = () => all<Recurring>((a, b) => db.from('recurring').select(RECURRING).order('day').order('id').range(a, b))
  const settings = async (): Promise<Settings> => {
    const get = () => run(db.from('settings').select('budget,last_backup_at,created_at').maybeSingle()) as Promise<Settings | null>
    const s = await get()
    if (s) return s
    await run(db.from('settings').upsert({ budget: null }, { onConflict: 'user_id', ignoreDuplicates: true }))
    return (await get()) ?? { budget: null, last_backup_at: null }
  }
  const housing = async (): Promise<HousingPrefs | null> => {
    try {
      const [prefs, saved] = await Promise.all([
        run(db.from('housing_prefs').select('workplace').maybeSingle()) as Promise<{ workplace: string | null } | null>,
        all<{ notice: Notice }>((a, b) => db.from('saved_notices').select('notice').order('created_at').order('key').range(a, b)),
      ])
      return { workplace: prefs?.workplace ?? null, saved: saved.map(x => x.notice) }
    }
    catch (e) {
      if (isMissingTable(e)) return null
      throw e
    }
  }
  const saveWorkplace = async (workplace: string | null) => { await run(db.from('housing_prefs').upsert({ workplace }, { onConflict: 'user_id' })) }
  const stock = async (): Promise<Stock | null> => {
    try {
      const [items, wishes, prefs] = await Promise.all([
        all<StockItem>((a, b) => db.from('stock_items').select(ITEM).order('created_at').order('id').range(a, b)),
        all<Wish>((a, b) => db.from('wishes').select(WISH).order('created_at').order('id').range(a, b)),
        run(db.from('app_prefs').select('nav,kinds').maybeSingle()) as Promise<AppPrefs | null>,
      ])
      return { items, wishes, prefs: prefs ?? { nav: null, kinds: null } }
    }
    catch (e) {
      if (isMissingTable(e)) return null
      throw e
    }
  }
  const savePrefs = async (x: Partial<AppPrefs>) => { await run(db.from('app_prefs').upsert(x, { onConflict: 'user_id' })) }
  const saveSettings = async (x: Partial<Settings>) => { await run(db.from('settings').upsert(x, { onConflict: 'user_id' })) }

  return {
    expenses,
    recurring,
    settings,
    saveSettings,
    housing,
    saveWorkplace,
    stock,
    savePrefs,
    async saveItems(list) { await run(db.from('stock_items').upsert(list)) },
    async removeItem(id) { await run(db.from('stock_items').delete().eq('id', id)) },
    async saveWish(x) { await run(db.from('wishes').upsert(x)) },
    async removeWish(id) { await run(db.from('wishes').delete().eq('id', id)) },
    async saveNotice(notice) { await run(db.from('saved_notices').upsert({ key: notice.key, notice }, { onConflict: 'user_id,key' })) },
    async unsaveNotice(key) { await run(db.from('saved_notices').delete().eq('key', key)) },
    async saveExpense({ id, ...x }) {
      await run(id ? db.from('expenses').update(x).eq('id', id) : db.from('expenses').insert(x))
    },
    incomes: () => all<Income>((a, b) => db.from('incomes').select(INCOME).is('deleted_at', null)
      .order('received_on', { ascending: false }).order('id').range(a, b)),
    async saveIncome({ id, ...x }) {
      await run(id ? db.from('incomes').update(x).eq('id', id) : db.from('incomes').insert(x))
    },
    async addRecurring({ id: _, ...x }) { await run(db.from('recurring').insert(x)) },
    async changeRecurring(id, x, from) {
      await run(db.rpc('change_recurring', { p_id: id, p_name: x.name, p_amount: x.amount, p_category: x.category, p_day: x.day, p_from: from }))
    },
    async endRecurring(id, ends_on) { await run(db.from('recurring').update({ ends_on }).eq('id', id)) },
    async setDeleted(table, id, deleted) {
      await run(db.from(table).update({ deleted_at: deleted ? new Date().toISOString() : null }).eq('id', id))
    },
    async trash() {
      const [e, i] = await Promise.all([
        all<Expense>((a, b) => db.from('expenses').select(EXPENSE).not('deleted_at', 'is', null).order('deleted_at', { ascending: false }).order('id').range(a, b)),
        all<Income>((a, b) => db.from('incomes').select(INCOME).not('deleted_at', 'is', null).order('deleted_at', { ascending: false }).order('id').range(a, b)),
      ])
      return { expenses: e, incomes: i }
    },
    async purge(before) {
      await run(db.from('expenses').delete().lt('deleted_at', before))
      await run(db.from('incomes').delete().lt('deleted_at', before))
    },
    async feedback() {
      try {
        const [rows, people] = await Promise.all([
          all<Omit<Feedback, 'username'>>((a, b) => db.from('feedback').select(FEEDBACK).order('created_at', { ascending: false }).order('id').range(a, b)),
          all<{ user_id: string, username: string }>((a, b) => db.from('profiles').select('user_id,username').order('user_id').range(a, b)),
        ])
        const names = new Map(people.map(p => [p.user_id, p.username]))
        return rows.map(r => ({ ...r, username: names.get(r.user_id) ?? '이름 없음' }))
      }
      catch (e) {
        if (isMissingTable(e)) return null
        throw e
      }
    },
    async sendFeedback(x) { await run(db.from('feedback').insert(x)) },
    async answerFeedback(id, status, reply) { await run(db.rpc('answer_feedback', { p_id: id, p_status: status, p_reply: reply })) },
    async exportAll(): Promise<Backup> {
      const [e, r, i, s, h, k] = await Promise.all([
        all<Expense>((a, b) => db.from('expenses').select(EXPENSE).order('id').range(a, b)),
        recurring(),
        all<Income>((a, b) => db.from('incomes').select(INCOME).order('id').range(a, b)),
        settings(),
        housing(),
        stock(),
      ])
      return { app: 'dotori-dashboard', version: 1, exportedAt: new Date().toISOString(), expenses: e, recurring: r, incomes: i, settings: s, housing: h, stock: k }
    },
    async importAll(b) {
      // 정해진 항목만 골라 넣는다. user_id 는 데이터베이스가 지금 로그인한 사람으로 채운다.
      const put = async (table: string, cols: string, rows: object[]) => {
        const keys = cols.split(',')
        for (let i = 0; i < rows.length; i += 500) {
          const part = rows.slice(i, i + 500).map(r => Object.fromEntries(keys.map(k => [k, (r as Record<string, unknown>)[k] ?? (k === 'created_at' ? b.exportedAt : null)])))
          await run(db.from(table).upsert(part))
        }
      }
      await put('expenses', EXPENSE, b.expenses)
      await put('recurring', RECURRING, b.recurring)
      await put('incomes', INCOME, b.incomes)
      if (b.settings) await saveSettings({ budget: b.settings.budget })
      if (b.housing && await housing()) {
        if (b.housing.workplace) await saveWorkplace(b.housing.workplace)
        if (b.housing.saved.length) await run(db.from('saved_notices').upsert(b.housing.saved.map(notice => ({ key: notice.key, notice })), { onConflict: 'user_id,key' }))
      }
      if (b.stock && await stock()) {
        await put('stock_items', ITEM, b.stock.items)
        await put('wishes', WISH, b.stock.wishes)
        await savePrefs({ nav: b.stock.prefs.nav, kinds: b.stock.prefs.kinds })
      }
    },
  }
}
