/** 아이폰과 아이패드. 아이패드는 스스로를 맥이라고 알려서 손가락 터치가 되는지도 본다. */
export const isAppleMobile = (userAgent: string, touchPoints: number) =>
  /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)
