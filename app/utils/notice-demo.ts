import type { Notice, NoticeFeed } from '#shared/notices'
import { addDays } from './dates'

/** 둘러보기용으로 지어낸 공고 */
export function demoFeed(today: string): NoticeFeed {
  const make = (i: number, title: string, type: string, region: string, areas: string[], opens: number | null, closes: number | null, deposit: number | null, rent: number | null, special = false): Notice => ({
    key: `demo-${i}`, title: `[예시] ${title}`, type, region, areas, special, deposit, rent, agency: i % 2 ? 'LH' : 'SH', sources: [i % 2 ? 'LH' : 'SH'],
    posted: addDays(today, -6), opens: opens === null ? null : addDays(today, opens), closes: closes === null ? null : addDays(today, closes),
    url: i % 2 ? 'https://apply.lh.or.kr' : 'https://www.i-sh.co.kr',
  })
  return {
    fetchedAt: new Date().toISOString(),
    sources: { LH: 'ok', SH: 'ok', 마이홈: 'ok' },
    notices: [
      make(2, '도토리마을 청년 매입임대주택 입주자 모집공고', '매입임대', '서울', ['은평구'], -2, 2, 1000000, 210000),
      make(1, '햇살지구 행복주택 예비입주자 모집공고', '행복주택', '경기', ['고양시'], -1, 5, 28000000, 130000),
      make(4, '참나무역 청년안심주택 공공임대 모집공고', '청년안심주택', '서울', ['성동구'], 3, 9, null, null),
      make(3, '바다마을 국민임대주택 입주자 모집공고', '국민임대', '인천', ['부평구'], 6, 12, 19000000, 170000),
      make(6, '다람쥐길 행복주택 잔여세대 모집공고', '행복주택', '서울', ['강동구'], null, null, null, null),
      make(5, '신혼·신생아 매입임대주택 모집공고', '매입임대', '경기', ['수원시'], -3, 7, null, null, true),
    ],
  }
}
