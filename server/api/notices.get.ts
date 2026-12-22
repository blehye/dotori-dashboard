import { isOpen, mergeNotices, type Notice, type NoticeFeed, type SourceState } from '#shared/notices'

// 공개된 공고만 다룬다. 개인 정보는 받지도 돌려주지도 않는다.
export default defineEventHandler(async (event): Promise<NoticeFeed> => {
  const raw = String(useRuntimeConfig(event).dataGoKrKey ?? '').trim()
  const key = raw.includes('%') ? decodeURIComponent(raw) : raw
  const jobs: [string, (() => Promise<Notice[]>) | null][] = [
    ['LH', key ? () => loadLh(key) : null],
    ['SH', loadSh],
    ['마이홈', key ? () => loadMyhome(key) : null],
  ]
  const sources: Record<string, SourceState> = {}
  const lists = await Promise.all(jobs.map(async ([name, load]) => {
    if (!load) { sources[name] = 'no-key'; return [] }
    try {
      const list = await load()
      sources[name] = 'ok'
      return list
    }
    catch (e) {
      sources[name] = 'failed'
      console.error(`[notices] ${name}: ${e instanceof Error ? e.message : 'error'}`)
      return []
    }
  }))
  const today = new Date(Date.now() + 9 * 36e5).toISOString().slice(0, 10)
  const good = Object.values(sources).every(s => s === 'ok')
  // Vercel CDN 이 3시간 동안 기억한다. 실패한 곳이 있으면 10분 뒤 다시 가져온다.
  setResponseHeader(event, 'Cache-Control', 'public, max-age=0, must-revalidate')
  setResponseHeader(event, 'Vercel-CDN-Cache-Control', good ? 'max-age=10800, stale-while-revalidate=43200' : 'max-age=600')
  return { fetchedAt: new Date().toISOString(), sources, notices: mergeNotices(lists.flat()).filter(n => isOpen(n, today)) }
})
