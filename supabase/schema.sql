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

-- 본인 데이터만 읽고 쓸 수 있게 한다.
do $$
declare t text;
begin
  foreach t in array array['expenses', 'recurring', 'incomes', 'settings', 'saved_notices', 'housing_prefs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "owner only" on public.%I', t);
    execute format('create policy "owner only" on public.%I for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- 정기결제 바꾸기: p_from(이번 달 1일)부터 새 값을 쓰고, 그 전 기록은 그대로 둔다.
create or replace function public.change_recurring(
  p_id uuid, p_name text, p_amount bigint, p_category text, p_day smallint, p_from date
) returns void language plpgsql security invoker set search_path = '' as $$
declare old public.recurring;
begin
  select * into old from public.recurring where id = p_id for update;
  if not found then raise exception 'recurring not found'; end if;
  if old.starts_on >= p_from then
    update public.recurring set name = p_name, amount = p_amount, category = p_category, day = p_day where id = p_id;
  else
    update public.recurring set ends_on = p_from - 1 where id = p_id;
    insert into public.recurring (name, amount, category, day, starts_on)
    values (p_name, p_amount, p_category, p_day, p_from);
  end if;
end $$;
revoke all on function public.change_recurring(uuid, text, bigint, text, smallint, date) from public, anon;
grant execute on function public.change_recurring(uuid, text, bigint, text, smallint, date) to authenticated;

-- 이 앱은 주인 한 명만 써요. 첫 계정이 생긴 뒤에는 아무도 가입할 수 없어요.
create or replace function public.only_one_owner() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from auth.users) then
    raise exception 'This dashboard already has an owner';
  end if;
  return new;
end $$;
revoke all on function public.only_one_owner() from public, anon, authenticated;
drop trigger if exists only_one_owner on auth.users;
create trigger only_one_owner before insert on auth.users
  for each row execute function public.only_one_owner();
