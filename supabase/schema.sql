-- 도토리 대시보드 데이터베이스 설정
-- Supabase > SQL Editor 에 전체를 붙여넣고 Run 을 한 번 누르세요. 다시 실행해도 안전하고, 기록은 지워지지 않아요.

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  spent_on date not null,
  name text not null check (char_length(name) between 1 and 60),
  amount bigint not null check (amount > 0),
  category text not null check (char_length(category) between 1 and 30),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists expenses_user_date on public.expenses (user_id, spent_on);
-- kind: 쓴 돈(spend), 돌려받아서 쓴 돈에서 빼는 돈(refund), 적금처럼 모은 돈(saving). dating 은 데이트로 쓴 돈
alter table public.expenses add column if not exists kind text not null default 'spend' check (kind in ('spend', 'refund', 'saving'));
alter table public.expenses add column if not exists dating boolean not null default false;

-- 금액을 바꾸면 지난 기록이 달라지지 않도록, 기간(starts_on ~ ends_on)을 나눠 새 줄로 저장한다.
create table if not exists public.recurring (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 60),
  amount bigint not null check (amount > 0),
  category text not null check (char_length(category) between 1 and 30),
  day smallint not null check (day between 1 and 31),
  starts_on date not null,
  ends_on date,
  created_at timestamptz not null default now()
);
-- every 는 몇 개월마다 내는지, anchor 는 내는 달 가운데 하나(그 달 1일). kind 가 saving 이면 매달 모으는 돈
alter table public.recurring add column if not exists every smallint not null default 1 check (every between 1 and 12);
alter table public.recurring add column if not exists anchor date;
alter table public.recurring add column if not exists kind text not null default 'spend' check (kind in ('spend', 'saving'));

create table if not exists public.incomes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  received_on date not null,
  name text not null check (char_length(name) between 1 and 60),
  gross bigint not null check (gross > 0),
  amount bigint not null check (amount > 0),
  withheld boolean not null default false,
  pending boolean not null default false,
  category text not null check (char_length(category) between 1 and 30),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index if not exists incomes_user_date on public.incomes (user_id, received_on);

create table if not exists public.settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  budget bigint check (budget > 0),
  last_backup_at timestamptz,
  created_at timestamptz not null default now()
);

-- 청약: 관심 공고(공고 내용을 그대로 저장해 두어 목록에서 사라져도 볼 수 있다)와 직장이 있는 시군구
create table if not exists public.saved_notices (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (char_length(key) between 1 and 300),
  notice jsonb not null check (pg_column_size(notice) < 20000),
  created_at timestamptz not null default now(),
  primary key (user_id, key)
);
create table if not exists public.housing_prefs (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  workplace text check (char_length(workplace) <= 40)
);

-- 창고: 집에 있는 물건, 사고 싶은 것(bought 가 null 이면 고민 중), 메뉴 순서와 창고에서 쓸 종류
create table if not exists public.stock_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 30),
  category text check (char_length(category) <= 30),
  name text not null check (char_length(name) between 1 and 60),
  qty integer not null default 1 check (qty between 0 and 9999),
  expires text check (expires ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
  fresh boolean not null default false,
  keep_one boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists stock_items_user on public.stock_items (user_id, created_at);
-- shape 와 color 는 직접 고른 그림의 모양과 색(없으면 이름으로 짐작), photo 는 아래 stock_photos 의 id
alter table public.stock_items add column if not exists shape text check (char_length(shape) <= 30);
alter table public.stock_items add column if not exists color text check (char_length(color) <= 30);
alter table public.stock_items add column if not exists photo uuid;
-- 물건에 붙인 내 사진. 앱이 작게 줄여서 보내고, 물건을 지우면 함께 지워진다.
create table if not exists public.stock_photos (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id uuid not null references public.stock_items (id) on delete cascade,
  data text not null check (data like 'data:image/jpeg;base64,%' and char_length(data) <= 150000),
  created_at timestamptz not null default now()
);
create index if not exists stock_photos_item on public.stock_photos (item_id);
create index if not exists stock_photos_user on public.stock_photos (user_id);
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (char_length(kind) between 1 and 30),
  category text check (char_length(category) <= 30),
  name text not null check (char_length(name) between 1 and 60),
  price bigint not null check (price > 0),
  bought boolean,
  created_at timestamptz not null default now()
);
create index if not exists wishes_user on public.wishes (user_id, created_at);
create table if not exists public.app_prefs (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  nav text[] check (cardinality(nav) <= 50),
  kinds text[] check (cardinality(kinds) <= 50)
);

-- 함께 쓰는 사람. 가입하면 pending 으로 들어오고, 관리자가 approved 로 바꿔야 쓸 수 있다.
create table if not exists public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  username text not null check (char_length(username) between 1 and 255),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

-- 규칙에서 쓰는 확인 함수. 지금 로그인한 본인의 상태만 알려준다.
create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where user_id = (select auth.uid()) and status = 'approved')
$$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where user_id = (select auth.uid()) and status = 'approved' and is_admin)
$$;
revoke all on function public.is_approved(), public.is_admin() from public, anon;
grant execute on function public.is_approved(), public.is_admin() to authenticated;

-- 아이디로 가입하면 앱이 '아이디@id.dotori.invalid' 로 바꿔 보낸다. 메일이 갈 수 없는 주소다.
create or replace function public.username_of(p_email text) returns text
language sql immutable set search_path = '' as $$
  select coalesce(nullif(regexp_replace(p_email, '@id\.dotori\.invalid$', ''), ''), '이름 없음')
$$;
revoke all on function public.username_of(text) from public, anon, authenticated;

-- 첫 계정은 관리자, 그 뒤 계정은 승인 대기. 대기가 50명 쌓이면 더 받지 않는다.
create or replace function public.add_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
declare first boolean;
begin
  perform pg_advisory_xact_lock(hashtext('dotori-profiles'));
  first := not exists (select 1 from public.profiles where is_admin);
  if not first and (select count(*) from public.profiles where status = 'pending') >= 50 then
    raise exception 'Too many pending members';
  end if;
  insert into public.profiles (user_id, username, status, is_admin)
  values (new.id, public.username_of(new.email), case when first then 'approved' else 'pending' end, first)
  on conflict (user_id) do nothing;
  return new;
end $$;
revoke all on function public.add_profile() from public, anon, authenticated;

-- 처음 버전에 있던 한 명 제한을 없애고, 이미 쓰던 계정(가장 먼저 만든 계정)을 관리자로 이어준다.
drop trigger if exists only_one_owner on auth.users;
drop function if exists public.only_one_owner();
drop trigger if exists add_profile on auth.users;
create trigger add_profile after insert on auth.users
  for each row execute function public.add_profile();
insert into public.profiles (user_id, username, status, is_admin, created_at)
select u.id, public.username_of(u.email), case when f.first then 'approved' else 'pending' end, f.first, u.created_at
from auth.users u
cross join lateral (select not exists (select 1 from public.profiles where is_admin)
  and u.id = (select o.id from auth.users o order by o.created_at, o.id limit 1) as first) f
on conflict (user_id) do nothing;

-- 관리자가 승인하거나 거절한다. 거절하면 기록은 남지만 더는 읽고 쓸 수 없다.
create or replace function public.set_member_status(p_user uuid, p_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if p_status not in ('approved', 'rejected') then raise exception 'bad status'; end if;
  update public.profiles set status = p_status where user_id = p_user and not is_admin;
  if not found then raise exception 'member not found'; end if;
end $$;
revoke all on function public.set_member_status(uuid, text) from public, anon;
grant execute on function public.set_member_status(uuid, text) to authenticated;

alter table public.profiles enable row level security;
drop policy if exists "own or admin" on public.profiles;
create policy "own or admin" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;

-- 승인된 사람이 본인 데이터만 읽고 쓸 수 있게 한다.
do $$
declare t text;
begin
  foreach t in array array['expenses', 'recurring', 'incomes', 'settings', 'saved_notices', 'housing_prefs', 'stock_items', 'stock_photos', 'wishes', 'app_prefs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "owner only" on public.%I', t);
    execute format('create policy "owner only" on public.%I for all to authenticated using (user_id = (select auth.uid()) and (select public.is_approved())) with check (user_id = (select auth.uid()) and (select public.is_approved()))', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- 의견 보내기. 보낸 사람과 관리자만 읽는다. 상태와 답은 관리자가 아래 함수로만 바꾼다.
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('bother', 'wish', 'ask')),
  body text not null check (char_length(btrim(body)) > 0 and char_length(body) <= 1000),
  screen text not null check (char_length(screen) <= 30),
  device text not null check (char_length(device) <= 100),
  status text not null default 'new' check (status in ('new', 'doing', 'done')),
  reply text check (char_length(reply) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists feedback_user_date on public.feedback (user_id, created_at);
alter table public.feedback enable row level security;
drop policy if exists "read own or admin" on public.feedback;
create policy "read own or admin" on public.feedback for select to authenticated
  using ((select public.is_approved()) and (user_id = (select auth.uid()) or (select public.is_admin())));
drop policy if exists "send own" on public.feedback;
create policy "send own" on public.feedback for insert to authenticated
  with check ((select public.is_approved()) and user_id = (select auth.uid()));
revoke all on public.feedback from anon, authenticated;
grant select, insert (kind, body, screen, device) on public.feedback to authenticated;

create or replace function public.answer_feedback(p_id uuid, p_status text, p_reply text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  update public.feedback set status = p_status, reply = nullif(btrim(p_reply), '') where id = p_id;
  if not found then raise exception 'feedback not found'; end if;
end $$;
revoke all on function public.answer_feedback(uuid, text, text) from public, anon;
grant execute on function public.answer_feedback(uuid, text, text) to authenticated;

-- 정기결제 바꾸기: p_from(이번 달 1일)부터 새 값을 쓰고, 그 전 기록은 그대로 둔다.
drop function if exists public.change_recurring(uuid, text, bigint, text, smallint, date);
create or replace function public.change_recurring(
  p_id uuid, p_name text, p_amount bigint, p_category text, p_day smallint, p_from date,
  p_every smallint default 1, p_anchor date default null
) returns void language plpgsql security invoker set search_path = '' as $$
declare old public.recurring;
begin
  select * into old from public.recurring where id = p_id for update;
  if not found then raise exception 'recurring not found'; end if;
  if old.starts_on >= p_from then
    update public.recurring set name = p_name, amount = p_amount, category = p_category, day = p_day, every = p_every, anchor = p_anchor where id = p_id;
  else
    update public.recurring set ends_on = p_from - 1 where id = p_id;
    insert into public.recurring (name, amount, category, day, starts_on, every, anchor, kind)
    values (p_name, p_amount, p_category, p_day, p_from, p_every, p_anchor, old.kind);
  end if;
end $$;
revoke all on function public.change_recurring(uuid, text, bigint, text, smallint, date, smallint, date) from public, anon;
grant execute on function public.change_recurring(uuid, text, bigint, text, smallint, date, smallint, date) to authenticated;
