import { fromLh, fromMyhome, fromShRss, type Notice } from '#shared/notices'

type Row = Record<string, unknown>
const LH = 'https://apis.data.go.kr/B552555/lhLeaseNoticeInfo1/lhLeaseNoticeInfo1'
const MYHOME = 'https://apis.data.go.kr/1613000/HWSPR02/rsdtRcritNtcList'
const SH = 'https://www.i-sh.co.kr/main/lay2/program/S1T294C295/www/rss/rssNoticeWrite.do'
const SIZE = 100, MAX_PAGES = 10

async function get(url: string, params: Record<string, string> = {}): Promise<ArrayBuffer> {
  const q = new URLSearchParams(params).toString()
  const res = await fetch(q ? `${url}?${q}` : url, { signal: AbortSignal.timeout(20000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res.arrayBuffer()
}
async function getJson(url: string, params: Record<string, string>): Promise<unknown> {
  const body = new TextDecoder().decode(await get(url, params))
  try { return JSON.parse(body) }
  // 키가 틀렸거나 활용신청이 안 됐으면 JSON 대신 XML 오류가 온다. 주소에는 키가 있으므로 남기지 않는다.
  catch { throw new Error(body.match(/<(?:returnAuthMsg|errMsg|resultMsg)>([^<]{1,80})/)?.[1] ?? '알 수 없는 응답') }
}
async function pages(load: (page: number) => Promise<Row[]>): Promise<Row[]> {
  const out: Row[] = []
  for (let p = 1; p <= MAX_PAGES; p++) {
    const rows = await load(p)
    out.push(...rows)
    if (rows.length < SIZE) break
  }
  return out
}
const dots = (ms: number) => new Date(ms + 9 * 36e5).toISOString().slice(0, 10).replaceAll('-', '.')

export function lhRows(json: unknown): Row[] {
  for (const part of Array.isArray(json) ? json : [json]) {
    const list = (part as { dsList?: unknown } | null)?.dsList
    if (Array.isArray(list)) return list as Row[]
  }
  throw new Error('LH 응답 형식이 달라요')
}
export function myhomeRows(json: unknown): Row[] {
  const body = (json as { response?: { body?: { item?: unknown, items?: unknown, totalCount?: unknown } } } | null)?.response?.body
  if (!body) throw new Error('마이홈 응답 형식이 달라요')
  const items = body.item ?? (body.items as { item?: unknown } | undefined)?.item ?? body.items
  if (Array.isArray(items)) return items as Row[]
  return items && typeof items === 'object' ? [items as Row] : []
}

// 06 임대주택, 13 주거복지(매입임대, 전세임대)
export async function loadLh(key: string): Promise<Notice[]> {
  const now = Date.now()
  const rows = await Promise.all(['06', '13'].map(type => pages(async page => lhRows(await getJson(LH, {
    ServiceKey: key, PG_SZ: String(SIZE), PAGE: String(page), UPP_AIS_TP_CD: type,
    PAN_NT_ST_DT: dots(now - 90 * 864e5), CLSG_DT: dots(now + 180 * 864e5),
  })))))
  return fromLh(rows.flat())
}
// 11 서울, 28 인천, 41 경기
export async function loadMyhome(key: string): Promise<Notice[]> {
  const rows = await Promise.all(['11', '28', '41'].map(brtcCode => pages(async page => myhomeRows(await getJson(MYHOME, {
    serviceKey: key, numOfRows: String(SIZE), pageNo: String(page), brtcCode,
  })))))
  return fromMyhome(rows.flat())
}
export async function loadSh(): Promise<Notice[]> {
  const bytes = await get(SH)
  const head = new TextDecoder('latin1').decode(bytes.slice(0, 200))
  const xml = new TextDecoder(/encoding=["']euc-kr/i.test(head) ? 'euc-kr' : 'utf-8').decode(bytes)
  if (!xml.includes('<rss')) throw new Error('SH 응답 형식이 달라요')
  return fromShRss(xml)
}
