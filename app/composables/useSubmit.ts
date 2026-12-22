/** 사용자가 고칠 수 있는 입력 실수 */
export class FormError extends Error {}

/** 저장 중 중복 클릭을 막고, 실패하면 입력창을 닫지 않은 채 이유를 보여준다. */
export function useSubmit() {
  const store = useStore()
  const busy = ref(false), error = ref('')
  async function submit(job: () => Promise<void>) {
    if (busy.value) return
    busy.value = true
    error.value = ''
    try {
      await job()
      store.closeSheet()
    }
    catch (e) { error.value = e instanceof FormError ? e.message : errorText(e) }
    finally { busy.value = false }
  }
  return { busy, error, submit }
}

export function errorText(e: unknown): string {
  const m = e instanceof Error ? e.message : String(e)
  if (/row-level security|permission denied/i.test(m)) return '아직 쓸 수 있는 권한이 없어요. 관리자에게 승인을 부탁해 주세요'
  if (/fetch|network|load failed/i.test(m)) return '인터넷 연결을 확인하고 다시 시도해 주세요'
  if (/jwt|token/i.test(m)) return '로그인이 풀렸어요. 다시 로그인해 주세요'
  return `저장소에서 오류가 났어요: ${m}`
}
