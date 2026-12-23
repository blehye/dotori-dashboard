export type LedgerView = 'all' | 'date' | 'saving'

/** 가계부에서 고른 보기. 휴대폰 아래쪽 입력 버튼이 같이 쓴다. */
export const useLedgerView = () => useState<LedgerView>('ledger-view', () => 'all')
