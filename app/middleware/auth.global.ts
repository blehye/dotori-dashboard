export default defineNuxtRouteMiddleware(async (to) => {
  const { client } = useBackend()
  if (!client) return to.path === '/login' ? navigateTo('/') : undefined
  const { data } = await client.auth.getSession()
  if (!data.session && to.path !== '/login') return navigateTo('/login')
  if (data.session && to.path === '/login') return navigateTo('/')
})
