import type { Feedback, FeedbackKind, FeedbackStatus } from './types'

export const FEEDBACK_KINDS: Record<FeedbackKind, string> = { bother: '불편해요', wish: '이런 기능이 있으면 좋겠어요', ask: '궁금해요' }
export const FEEDBACK_STATUS: Record<FeedbackStatus, string> = { new: '접수', doing: '진행 중', done: '완료' }
export const FEEDBACK_MAX = 1000

/** 아직 손대지 않은 새 의견. 상태가 접수여도 답을 적었으면 본 것으로 친다. */
export const isFresh = (f: Feedback) => f.status === 'new' && !f.reply

const ORDER: FeedbackStatus[] = ['new', 'doing', 'done']
/** 접수, 진행 중, 완료 순서로, 같은 상태에서는 새 의견부터 */
export const byStatus = (list: Feedback[]) => [...list].sort((a, b) =>
  ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || Date.parse(b.created_at) - Date.parse(a.created_at))
