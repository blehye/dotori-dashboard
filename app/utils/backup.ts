import type { Backup } from './types'

const isRows = (x: unknown): x is { id: string }[] =>
  Array.isArray(x) && x.every(r => r && typeof r === 'object' && typeof (r as { id?: unknown }).id === 'string')

/** 백업 파일을 읽는다. 다른 파일이면 사람이 읽을 수 있는 오류를 던진다. */
export function parseBackup(text: string): Backup {
  let b: Partial<Backup>
  try { b = JSON.parse(text) }
  catch { throw new Error('백업 파일을 읽을 수 없어요') }
  if (b?.app !== 'dotori-dashboard') throw new Error('이 앱에서 내려받은 백업 파일이 아니에요')
  if (b.version !== 1) throw new Error('더 새로운 버전의 백업이에요. 앱을 먼저 업데이트해 주세요')
  if (!isRows(b.expenses) || !isRows(b.recurring) || !isRows(b.incomes)) throw new Error('백업 파일의 내용이 빠져 있어요')
  const h = b.housing
  if (h && (!Array.isArray(h.saved) || !h.saved.every(n => typeof n?.key === 'string' && typeof n.title === 'string' && Array.isArray(n.areas) && Array.isArray(n.sources)))) throw new Error('백업 파일의 관심 공고를 읽을 수 없어요')
  const s = b.stock
  if (s && (!isRows(s.items) || !isRows(s.wishes) || !s.prefs || typeof s.prefs !== 'object')) throw new Error('백업 파일의 창고 내용을 읽을 수 없어요')
  if (s?.photos && (!isRows(s.photos) || !s.photos.every(p => typeof p.item_id === 'string' && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.data)))) throw new Error('백업 파일의 창고 사진을 읽을 수 없어요')
  return b as Backup
}
