export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  // 로그인한 본인의 데이터만 다루는 앱이라 화면은 브라우저에서만 그린다.
  ssr: false,
  // Jua 와 Pretendard 는 로그인과 승인 대기 화면에서만 쓴다.
  css: ['@fontsource/jua/index.css', 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css', ...[400, 500, 600, 700].map(w => `@fontsource/ibm-plex-sans-kr/${w}.css`), '~/assets/main.css'],
  runtimeConfig: {
    dataGoKrKey: '', // NUXT_DATA_GO_KR_KEY. 서버에서만 쓴다.
    public: { supabaseUrl: '', supabaseKey: '' }, // NUXT_PUBLIC_SUPABASE_URL, NUXT_PUBLIC_SUPABASE_KEY
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ko' },
      title: '도토리 대시보드',
      meta: [
        { name: 'viewport', content: 'width=device-width,initial-scale=1,viewport-fit=cover' },
        // 아이폰이 금액을 전화번호로 알고 링크로 바꾸지 않게 한다.
        { name: 'format-detection', content: 'telephone=no' },
        { name: 'theme-color', content: '#dcedff' },
        { name: 'apple-mobile-web-app-title', content: '도토리' },
        { name: 'robots', content: 'noindex' },
      ],
      link: [
        { rel: 'manifest', href: '/manifest.webmanifest' },
        { rel: 'icon', href: '/icon.svg', type: 'image/svg+xml' },
        { rel: 'apple-touch-icon', href: '/icon-192.png' },
      ],
    },
  },
  // 공공기관 사이트가 해외 접속을 막을 수 있어서 서울에서 실행한다.
  nitro: { vercel: { functions: { regions: ['icn1'], maxDuration: 60 } } },
  typescript: { strict: true },
  telemetry: false,
})
