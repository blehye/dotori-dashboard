const SIDE = 480, MAX = 120_000

/** 고른 사진을 작게 줄여 글자로 바꾼다. 위치 같은 사진 정보는 이때 모두 빠진다. */
export async function shrinkPhoto(file: File): Promise<string> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    try { await img.decode() }
    catch { throw new FormError('이 사진은 열 수 없어요. 다른 사진을 골라 주세요') }
    const canvas = document.createElement('canvas'), ctx = canvas.getContext('2d')!
    for (let side = SIDE; side >= 240; side -= 80) {
      const k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight))
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k))
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k))
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      const data = canvas.toDataURL('image/jpeg', 0.8)
      if (data.length <= MAX) return data
    }
    throw new FormError('사진이 너무 커요. 다른 사진을 골라 주세요')
  }
  finally { URL.revokeObjectURL(url) }
}
