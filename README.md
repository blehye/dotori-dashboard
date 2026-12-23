# 도토리 대시보드

도토리를 모으듯 내 생활을 차곡차곡 적고 한눈에 보는 개인용 웹앱이에요. 지금은 지출, 정기결제, 부수입을 다루고, 기능을 하나씩 더할 수 있어요. 갤럭시, 아이폰, 맥북, 윈도우에서 앱처럼 추가해 쓸 수 있어요.

각자 자기 계정에 복사해서 쓰는 방식이에요. 돈 기록은 GitHub이 아니라 **내 Supabase 데이터베이스**에만 저장되고, 은행이나 카드와는 연결하지 않아요.

- **가계부:** 빠른 지출 입력, 날짜별·분류별 차트, 매달이나 몇 개월마다 자동으로 들어가는 정기결제, 이번 달에 줄이는 방법 알려주기, 데이트 비용 모아 보기, 돌려받은 돈 빼기
- **모은 돈:** 적금, ISA, 연금저축에 넣은 돈을 쓴 돈과 따로 적기
- **부수입:** 받은 돈과 받을 돈, 3.3% 원천징수 계산, 올해 합계
- **백업:** 전체 기록을 파일로 내려받고 되돌리기, 30일 휴지통
- **청약:** LH, SH, 마이홈포털의 수도권 임대 공고를 자동으로 모아 지역·유형·마감일로 보기, 관심 공고, 직장까지의 거리
- **창고:** 집에 있는 화장품과 생필품을 화장대 서랍과 선반에 놓인 그림이나 내 사진으로 보기, 색깔별·유통기한순 정리, 사고 싶은 것을 적어 두는 고민 목록, 안 사고 모은 돈
- **이벤트:** 이벤트를 모아 둔 사이트(이벤트 코리아, 슈퍼투데이, 이벤트픽)로 바로 가는 버튼
- **함께 쓰기:** 아이디로 가입한 사람을 내가 승인하면 각자 자기 기록만 보며 쓸 수 있어요
- **메뉴 순서:** 휴대폰 아래와 컴퓨터 왼쪽 메뉴의 순서를 각자 정하기
- **의견 보내기:** 함께 쓰는 사람이 불편한 점과 바라는 기능을 앱에서 보내고, 관리자가 답과 진행 상태를 남겨요

## 먼저 둘러보기

Node.js 22가 필요해요. 설정 없이 실행하면 예시 데이터로 열려요.

```bash
npm install
npm run dev
```

## 내 앱으로 설치하기

[GitHub](https://github.com), [Supabase](https://supabase.com), [Vercel](https://vercel.com) 무료 계정이 필요해요.

### 1. 데이터베이스 만들기 (Supabase)

1. 새 프로젝트를 만들어요. 지역은 Seoul을 고르면 빨라요.
2. **SQL Editor**에 [`supabase/schema.sql`](supabase/schema.sql) 전체를 붙여넣고 **Run**을 눌러요.
3. **Authentication > Users > Add user > Create new user**에서 내 이메일과 비밀번호로 계정을 만들어요. **Auto Confirm User**를 켜 주세요.
   **처음 만든 계정이 관리자**가 돼요. 앱 주소를 다른 사람에게 알리기 전에 꼭 먼저 만들어 주세요.
4. 프로젝트의 **Connect** 창에서 **Project URL**과 **publishable 키**를 복사해 둬요. (키는 **Settings > API Keys**에도 있어요.)

> `secret` 키나 `service_role` 키는 모든 데이터를 볼 수 있는 키예요. 이 앱에는 필요 없으니 어디에도 넣지 마세요.

### 2. 인터넷에 올리기 (Vercel)

아래 버튼을 누르고 GitHub으로 로그인하면, 코드가 내 GitHub 계정으로 복사되고 앱이 올라가요.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fblehye%2Fdotori-dashboard&project-name=dotori-dashboard&repository-name=dotori-dashboard&env=NUXT_PUBLIC_SUPABASE_URL,NUXT_PUBLIC_SUPABASE_KEY)

중간에 두 값을 물어보면 1단계에서 복사한 것을 넣어요.

| 이름 | 값 |
|---|---|
| `NUXT_PUBLIC_SUPABASE_URL` | Project URL |
| `NUXT_PUBLIC_SUPABASE_KEY` | publishable 키 |

### 3. 청약 공고 가져오기 (선택)

SH 공고는 키 없이 나와요. LH와 마이홈포털 공고까지 보려면 무료 인증키가 필요해요.

1. [공공데이터포털](https://www.data.go.kr)에 가입하고 두 가지를 **활용신청**해요: [LH 분양임대공고문 조회](https://www.data.go.kr/data/15058530/openapi.do), [마이홈포털 공공주택 모집공고 조회](https://www.data.go.kr/data/15108420/openapi.do)
2. 마이페이지에서 **일반 인증키**를 복사해요.
3. Vercel 프로젝트의 **Settings > Environment Variables**에 `NUXT_DATA_GO_KR_KEY`라는 이름으로 넣고 **Redeploy**해요.

공고는 약 3시간마다 새로 가져와요. 신청 자격과 날짜는 꼭 공고 원문에서 확인해 주세요. SH는 공식 RSS에 올라와 있는 최근 글만 가져와요.

### 4. 앱처럼 추가하기

앱 주소 뒤에 `/install`을 붙이면 기기에 맞는 설치 방법이 나와요. 로그인하지 않아도 보이니 방법을 묻는 사람에게 이 주소를 보내 주세요. 로그인 화면과 **설정**에서도 열 수 있어요.

- **갤럭시:** Chrome으로 주소를 열고 메뉴(⋮)에서 **홈 화면에 추가**
- **맥북:** Safari의 **파일 > Dock에 추가**, 또는 Chrome 메뉴에서 설치
- **아이폰:** Safari로 주소를 열고 공유 버튼에서 **홈 화면에 추가**. 공유 버튼이 안 보이면 ⋯ 안에 있어요. 추가한 앱에서는 처음 한 번 다시 로그인해요.
- **윈도우:** Edge나 Chrome으로 주소를 열고 주소창 오른쪽의 설치 아이콘 누르기

### 5. 다른 사람과 함께 쓰기 (선택)

1. Supabase의 **Authentication > Sign In / Providers > Email**에서 **Confirm email**을 꺼요. 이메일 없이 아이디로 가입하기 때문에 꺼야 가입할 수 있어요. **Allow new users to sign up**은 켜 둬요.
2. 앱 주소를 알려주면 상대가 **가입하기**에서 아이디(영문, 숫자 5자 이상)와 비밀번호를 정해요.
3. 앱의 **설정 > 함께 쓰는 사람**에서 승인해요. 승인하기 전에는 아무것도 읽거나 쓸 수 없어요.

함께 쓰는 사람은 **설정 > 의견 보내기**에서 의견을 보낼 수 있어요. 의견은 보낸 사람과 관리자만 보고, 새 의견이 오면 관리자의 **설정** 메뉴에 숫자가 떠요. 문제를 찾기 쉽도록 기기 종류, 브라우저, 화면 크기도 함께 저장돼요.

혼자만 쓸 거라면 **Allow new users to sign up**을 꺼 두면 가입 신청도 들어오지 않아요.

## 업데이트하기

`supabase/schema.sql`이 바뀐 업데이트라면 SQL Editor에서 전체를 한 번 더 실행해 주세요. 기록은 지워지지 않아요.

## 알아두기

- Supabase 무료 프로젝트는 한동안 쓰지 않으면 멈춰요. 메일이 오면 Supabase에서 다시 켜 주세요.
- 무료 요금제에는 자동 백업이 없어요. 설정에서 한 달에 한 번 백업을 내려받아 주세요. 백업 파일에는 돈 기록이 그대로 들어 있으니 공개된 곳에 올리지 마세요.
- 이메일을 받지 않아서 비밀번호 찾기는 없어요. 잊었다면 Supabase의 SQL Editor에서 새로 정해요. 아이디로 가입한 계정의 이메일은 `아이디@id.dotori.invalid`예요.
  `update auth.users set encrypted_password = extensions.crypt('새 비밀번호', extensions.gen_salt('bf', 10)) where email = '계정 이메일';`
- 관리자는 데이터베이스 주인이라 Supabase에서 모든 사람의 기록을 볼 수 있어요. 함께 쓰는 사람에게 미리 알려 주세요.

## 개발

Nuxt 4, Vue 3, TypeScript, Supabase(Postgres)로 만들었어요.

```bash
npm test           # 날짜, 정기결제, 백업 계산 시험
npm run typecheck
npm run build
```

- `app/pages`: 화면. 새 기능은 여기에 화면을 만들고 `app/utils/nav.ts`에 한 줄을 더하면 메뉴에 나와요.
- `app/utils/stock.ts`: 창고에 넣을 수 있는 종류. 개수만 세는 종류는 한 줄만 더하면 돼요.
- `app/utils/stock-look.ts`, `stock-art.ts`: 제품 이름으로 짐작하는 모양과 색, 그리고 그 그림
- `app/composables/useStore.ts`: 화면이 함께 쓰는 데이터와 저장 동작
- `app/utils/repo-supabase.ts`, `repo-demo.ts`: 실제 저장소와 예시 저장소. 같은 `Repo` 모양을 따라요.
- `server/api/notices.get.ts`, `shared/notices.ts`: 청약 공고를 가져와 한 모양으로 정리하는 곳
- `supabase/schema.sql`: 표와 접근 규칙(RLS). 본인 데이터만 읽고 쓸 수 있어요.

## 라이선스

MIT
