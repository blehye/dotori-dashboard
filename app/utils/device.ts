/** 의견과 함께 저장하는 기기 설명. 예: '아이폰, Safari, 앱으로 열기, 390×844' */
export function describeDevice(userAgent: string, touchPoints: number, installed: boolean, width: number, height: number): string {
  const os = /iPhone|iPod/.test(userAgent) ? '아이폰'
    : isAppleMobile(userAgent, touchPoints) ? '아이패드'
      : /Android/.test(userAgent) ? '안드로이드'
        : /Windows/.test(userAgent) ? '윈도우'
          : /Macintosh/.test(userAgent) ? '맥' : '다른 기기'
  // 다른 브라우저도 Chrome 이나 Safari 라는 말을 함께 적어 보내서, 좁은 것부터 찾는다.
  const browser = ([[/KAKAOTALK/i, '카카오톡'], [/SamsungBrowser/, '삼성 인터넷'], [/Edg(A|iOS)?\//, 'Edge'], [/Firefox|FxiOS/, 'Firefox'], [/Chrome|CriOS/, 'Chrome'], [/Safari/, 'Safari']] as const)
    .find(([pattern]) => pattern.test(userAgent))?.[1] ?? '다른 브라우저'
  return [os, browser, ...(installed ? ['앱으로 열기'] : []), `${width}×${height}`].join(', ')
}

/** 아이폰과 아이패드. 아이패드는 스스로를 맥이라고 알려서 손가락 터치가 되는지도 본다. */
export const isAppleMobile = (userAgent: string, touchPoints: number) =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)
