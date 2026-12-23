export default defineNuxtRouteMiddleware(async (to) => {
  if (to.path === '/install') return // 설치 안내는 누구나 본다.
  const { client } = useBackend()
  const isLogin = to.path === '/login', isWaiting = to.path === '/waiting'
  if (!client) return isLogin || isWaiting ? navigateTo('/') : undefined
  const { data } = await client.auth.getSession()
  if (!data.session) return isLogin ? undefined : navigateTo('/login')
  let allowed = true
  try { allowed = await useMembers().allowed(data.session.user.id) }
  catch { if (isWaiting) return } // 확인하지 못하면 화면은 열어 주고, 데이터는 데이터베이스 규칙이 막는다.
  if (!allowed) return isWaiting ? undefined : navigateTo('/waiting')
  if (isLogin || isWaiting) return navigateTo('/')
})
