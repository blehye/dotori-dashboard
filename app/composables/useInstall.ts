// Chrome 과 Edge 는 설치할 수 있을 때 이 이벤트를 한 번 보낸다. 표준 타입에는 없다.
interface InstallEvent extends Event { prompt: () => Promise<{ outcome: 'accepted' | 'dismissed' }> }

const event = shallowRef<InstallEvent | null>(null)
const done = ref(false)

/** 어느 화면을 먼저 열었든 놓치지 않게 앱이 켜질 때 한 번 부른다. */
export function listenInstall() {
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); event.value = e as InstallEvent })
  addEventListener('appinstalled', () => { event.value = null; done.value = true })
}

export function useInstall() {
  async function install() {
    const e = event.value
    event.value = null // 한 이벤트로는 설치 창을 한 번만 띄울 수 있다. 취소하면 브라우저가 나중에 다시 보낸다.
    await e?.prompt()
  }
  return { ready: computed(() => !!event.value), done, install, installed: matchMedia('(display-mode: standalone)').matches }
}
