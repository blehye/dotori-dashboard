// 여러 기관의 공고를 한 모양으로 바꾸는 계산. 서버와 화면이 함께 쓰고, 네트워크는 쓰지 않는다.

export interface Notice {
  /** 관심 공고를 저장할 때 쓰는 값 */
  key: string
  title: string
  sources: string[]
  agency: string
  type: string
  region: string
  /** 시군구 이름. 모르면 빈 배열 */
  areas: string[]
  posted: string | null
  opens: string | null
  closes: string | null
  /** 원 단위. 여러 주택이 섞여 있으면 가장 낮은 값 */
  deposit: number | null
  rent: number | null
  url: string
  /** 신혼부부, 고령자처럼 대상이 정해진 공고 */
  special: boolean
}
export type SourceState = 'ok' | 'failed' | 'no-key'
export interface NoticeFeed { fetchedAt: string, sources: Record<string, SourceState>, notices: Notice[] }

type Row = Record<string, unknown>
const text = (x: unknown) => String(x ?? '').replace(/\s+/g, ' ').trim()

/** '20261224', '2026.12.24', '2026-12-24' 를 '2026-12-24' 로 바꾼다. */
export function toDate(x: unknown): string | null {
  const m = text(x).match(/^(20\d\d)\D?(\d{1,2})\D?(\d{1,2})/)
  return m ? checked(Number(m[1]), Number(m[2]), Number(m[3])) : null
}
function checked(y: number, m: number, d: number): string | null {
  const t = new Date(Date.UTC(y, m - 1, d))
  return t.getUTCMonth() === m - 1 && t.getUTCDate() === d ? t.toISOString().slice(0, 10) : null
}
function money(x: unknown): number | null {
  const n = Number(text(x).replace(/,/g, ''))
  return Number.isFinite(n) && n > 0 ? n : null
}
const least = (l: (number | null)[]) => { const n = l.filter(x => x !== null); return n.length ? Math.min(...n) : null }

const TYPES: [RegExp, string][] = [
  [/청년\s*안심\s*주택/, '청년안심주택'], [/행복\s*주택/, '행복주택'], [/전세\s*임대/, '전세임대'], [/든든\s*전세/, '든든전세'],
  [/장기\s*안심/, '장기안심주택'], [/장기\s*전세/, '장기전세'], [/매입\s*임대/, '매입임대'], [/통합\s*공공\s*임대/, '통합공공임대'],
  [/국민\s*임대/, '국민임대'], [/영구\s*임대/, '영구임대'],
]
export const typeOf = (...s: string[]): string => {
  for (const x of s) for (const [re, name] of TYPES) if (re.test(x)) return name
  return '기타'
}
export function isSpecial(title: string): boolean {
  if (/자립\s*준비|기숙사|희망하우징|의료안심/.test(title)) return true
  return /신혼|신생아|미리내집|고령자|다자녀|대학생/.test(title) && !/청년/.test(title)
}
export function regionOf(s: string): string | null {
  if (/서울/.test(s)) return '서울'
  if (/경기/.test(s)) return '경기'
  if (/인천/.test(s)) return '인천'
  return /전국|수도권/.test(s) ? '전국' : null
}
const plain = (title: string) => title.replace(/[[(【][^\])】]*(정정|재공고|변경)[^\])】]*[\])】]/g, '').replace(/[^0-9A-Za-z가-힣]/g, '').slice(0, 120)
const make = (n: Omit<Notice, 'key' | 'special'>): Notice => ({ ...n, key: `${n.region}|${plain(n.title)}|${n.posted ?? ''}`, special: isSpecial(n.title) })

export function fromLh(rows: Row[]): Notice[] {
  return rows.flatMap((r) => {
    const title = text(r.PAN_NM), region = regionOf(text(r.CNP_CD_NM)), url = text(r.DTL_URL)
    if (!title || !region || !/^https?:/.test(url) || /마감|발표/.test(text(r.PAN_SS))) return []
    return [make({
      title, region, url, sources: ['LH'], agency: 'LH', type: typeOf(title, text(r.AIS_TP_CD_NM)), areas: [],
      posted: toDate(r.PAN_NT_ST_DT) ?? toDate(r.PAN_DT), opens: null, closes: toDate(r.CLSG_DT), deposit: null, rent: null,
    })]
  })
}

/** 마이홈포털은 주택마다 한 줄씩 온다. 같은 공고(pblancId)끼리 묶는다. */
export function fromMyhome(rows: Row[]): Notice[] {
  const groups = new Map<string, Row[]>()
  for (const r of rows) {
    const id = text(r.pblancId) || text(r.pblancNm)
    if (id) groups.set(id, [...(groups.get(id) ?? []), r])
  }
  return [...groups.values()].flatMap((g) => {
    const r = g[0]!, title = text(r.pblancNm)
    const region = regionOf(text(r.brtcNm)) ?? regionOf(text(r.fullAdres))
    const url = text(r.pcUrl) || text(r.url)
    if (!title || !region || !/^https?:/.test(url)) return []
    return [make({
      title, region, url, sources: ['마이홈'], agency: text(r.suplyInsttNm) || '마이홈포털',
      type: typeOf(title, text(r.suplyTyNm), text(r.houseTyNm)),
      areas: [...new Set(g.map(x => text(x.signguNm)).filter(Boolean))],
      posted: toDate(r.rcritPblancDe), opens: toDate(r.beginDe), closes: toDate(r.endDe),
      deposit: least(g.map(x => money(x.rentGtn))), rent: least(g.map(x => money(x.mtRntchrg))),
    })]
  })
}

const ENTITIES: Record<string, string> = { lt: '<', gt: '>', quot: '"', apos: '\'', amp: '&', nbsp: ' ' }
const unescape = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (all, e: string) => {
  if (e[0] !== '#') return ENTITIES[e.toLowerCase()] ?? all
  const n = e[1]?.toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))
  return n > 0 && n <= 0x10FFFF ? String.fromCodePoint(n) : ''
})
const strip = (html: string) => text(unescape(html.replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]*>/g, ' ')))

const D = String.raw`(?:(20\d\d|\d\d)\s*[.년/-]\s*)?(\d{1,2})\s*[.월/-]\s*(\d{1,2})\s*[.일]?\s*(?:\(\s*[월화수목금토일]\s*\))?\s*(?:오전|오후)?\s*(?:\d{1,2}\s*[:시]\s*(?:\d{2}\s*분?)?)?`
const PERIOD = new RegExp(String.raw`(?:청약|신청|접수)\s*(?:접수|신청)?\s*(?:기간|일정|일시|기한)[^0-9]{0,30}${D}\s*[~∼～-]\s*${D}`, 'g')

/** 본문에서 접수 기간을 읽는다. 서로 다른 기간이 여러 개거나 앞뒤가 맞지 않으면 틀린 날짜 대신 null */
export function readPeriod(body: string, posted: string): { opens: string, closes: string } | null {
  const found = new Map<string, { opens: string, closes: string }>()
  for (const m of body.matchAll(PERIOD)) {
    const year = (y: string | undefined, base: number) => y ? (y.length === 2 ? 2000 + Number(y) : Number(y)) : base
    const y1 = year(m[1], Number(posted.slice(0, 4)))
    const opens = checked(y1, Number(m[2]), Number(m[3]))
    let closes = checked(year(m[4], y1), Number(m[5]), Number(m[6]))
    if (opens && closes && !m[4] && closes < opens) closes = checked(y1 + 1, Number(m[5]), Number(m[6]))
    if (!opens || !closes) return null
    const span = (Date.parse(closes) - Date.parse(opens)) / 864e5, wait = (Date.parse(opens) - Date.parse(posted)) / 864e5
    if (span < 0 || span > 60 || wait < -3 || wait > 120) return null
    found.set(`${opens}~${closes}`, { opens, closes })
  }
  return found.size === 1 ? [...found.values()][0]! : null
}

const kst = (ms: number) => new Date(ms + 9 * 36e5).toISOString().slice(0, 10)
const SEOUL_AREAS = ['종로', '용산', '성동', '광진', '동대문', '중랑', '성북', '강북', '도봉', '노원', '은평', '서대문', '마포', '양천', '강서', '구로', '금천', '영등포', '동작', '관악', '서초', '강남', '송파', '강동']

/** SH RSS 에는 당첨자 발표, 상가, 용역 글이 섞여 있어서 입주자 모집 공고만 남긴다. */
export function fromShRss(xml: string): Notice[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap((m) => {
    const tag = (t: string) => {
      const v = m[1]!.match(new RegExp(`<${t}>([\\s\\S]*?)</${t}>`))?.[1] ?? ''
      return v.includes('<![CDATA[') ? v.replace(/<!\[CDATA\[|\]\]>/g, '') : unescape(v)
    }
    const title = strip(tag('title')), url = tag('link').trim(), at = Date.parse(tag('pubDate'))
    const wanted = /모집\s*공고|입주자\s*(?:추가\s*)?모집|잔여\s*세대.*모집/.test(title)
      && !/발표|결과|경쟁률|상가|점포|용역|공사\s|분양|당첨|계약|서류|심사|재계약|취소/.test(title)
    if (!wanted || !/^https?:\/\/(www\.)?i-sh\.co\.kr\//.test(url) || Number.isNaN(at)) return []
    const posted = kst(at), period = readPeriod(strip(tag('content:encoded')), posted)
    return [make({
      title, url: url.replace(/^http:/, 'https:'), sources: ['SH'], agency: 'SH', type: typeOf(title), region: '서울',
      areas: SEOUL_AREAS.filter(a => title.includes(`${a}구`)).map(a => `${a}구`),
      posted, opens: period?.opens ?? null, closes: period?.closes ?? null, deposit: null, rent: null,
    })]
  })
}

const near = (a: string | null, b: string | null) => !a || !b || Math.abs(Date.parse(a) - Date.parse(b)) <= 14 * 864e5

/**
 * 서로 다른 기관이 함께 올린 같은 공고를 합친다. 앞에 온 것을 기준으로 빈 칸만 채운다.
 * 한 기관이 같은 제목으로 여러 번 올린 것은 다른 공고일 수 있어서 합치지 않는다.
 */
export function mergeNotices(list: Notice[]): Notice[] {
  const out: Notice[] = []
  for (const n of list) {
    const a = out.find(x => x.region === n.region && plain(x.title) === plain(n.title) && near(x.posted, n.posted)
      && !x.sources.some(s => n.sources.includes(s)))
    if (!a) { out.push({ ...n }); continue }
    a.sources = [...a.sources, ...n.sources]
    if (a.type === '기타') a.type = n.type
    if (!a.areas.length) a.areas = n.areas
    a.posted ??= n.posted
    a.opens ??= n.opens
    a.closes ??= n.closes
    a.deposit ??= n.deposit
    a.rent ??= n.rent
  }
  return out
}

/** 마감이 지났거나, 마감일을 모른 채 60일이 지난 공고는 뺀다. */
export function isOpen(n: Notice, today: string): boolean {
  if (n.closes) return n.closes >= today
  return !n.posted || (Date.parse(today) - Date.parse(n.posted)) / 864e5 <= 60
}
