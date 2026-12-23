import { isAppleMobile } from './device'

export type InstallDevice = 'galaxy' | 'iphone' | 'windows' | 'mac'

/** 기기마다 앱처럼 설치하는 순서 */
export const INSTALL_GUIDES: Record<InstallDevice, { label: string, steps: { icon: string, text: string }[], note: string }> = {
  galaxy: {
    label: '갤럭시',
    steps: [
      { icon: 'web', text: 'Chrome으로 이 화면을 열어요' },
      { icon: 'dots', text: '오른쪽 위 메뉴(⋮)를 눌러요' },
      { icon: 'addbox', text: '‘홈 화면에 추가’를 누르고, ‘설치’가 나오면 눌러요' },
    ],
    note: '홈 화면에 도토리 아이콘이 생겨요.',
  },
  iphone: {
    label: '아이폰',
    steps: [
      { icon: 'web', text: 'Safari로 이 화면을 열어요' },
      { icon: 'share', text: '공유 버튼을 눌러요. 안 보이면 ⋯ 안에 있어요' },
      { icon: 'addbox', text: '‘홈 화면에 추가’를 누르고 ‘추가’를 눌러요' },
    ],
    note: '‘웹 앱으로 열기’가 보이면 켜 주세요. 추가한 앱에서는 처음 한 번 다시 로그인해요.',
  },
  windows: {
    label: '윈도우',
    steps: [
      { icon: 'web', text: 'Chrome이나 Edge로 이 화면을 열어요' },
      { icon: 'install', text: '주소창 오른쪽의 설치 아이콘을 눌러요' },
      { icon: 'ok', text: '‘설치’를 눌러요' },
    ],
    note: '시작 메뉴에서 도토리를 찾아 열 수 있어요.',
  },
  mac: {
    label: '맥북',
    steps: [
      { icon: 'web', text: 'Chrome으로 이 화면을 열어요' },
      { icon: 'install', text: '주소창 오른쪽의 설치 아이콘을 눌러요' },
      { icon: 'ok', text: '‘설치’를 눌러요' },
    ],
    note: 'Safari라면 화면 맨 위 메뉴에서 파일 > Dock에 추가를 눌러요. 추가한 앱에서는 처음 한 번 다시 로그인해요.',
  },
}

/** 지금 기기에 맞는 안내. 알 수 없으면 갤럭시를 보여준다. */
export const installDevice = (userAgent: string, touchPoints: number): InstallDevice =>
  isAppleMobile(userAgent, touchPoints) ? 'iphone'
    : /Windows/.test(userAgent) ? 'windows'
      : /Macintosh/.test(userAgent) ? 'mac' : 'galaxy'

/** 카카오톡 안에서 열린 브라우저. 여기서는 설치할 수 없다. */
export const isKakao = (userAgent: string) => /KAKAOTALK/i.test(userAgent)
