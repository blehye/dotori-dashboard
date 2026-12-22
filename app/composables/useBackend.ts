import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Repo } from '~/utils/types'

// 브라우저에서만 도는 앱(ssr: false)이라 모듈 변수에 하나만 둔다.
let client: SupabaseClient | null = null
let repo: Repo | null = null

/** Supabase 설정이 없으면 client 는 null 이고, 예시 데이터로 열린다. */
export function useBackend() {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig().public
  if (!repo) {
    if (supabaseUrl && supabaseKey) {
      client = createClient(supabaseUrl, supabaseKey)
      repo = supabaseRepo(client)
    }
    else repo = demoRepo()
  }
  return { client, repo, demo: !client }
}
