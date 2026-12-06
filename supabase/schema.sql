-- 사용자별로 앱 데이터를 JSON 한 줄로 저장합니다.
create table if not exists public.app_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.app_state enable row level security;

create policy "own row select" on public.app_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "own row insert" on public.app_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own row update" on public.app_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own row delete" on public.app_state for delete to authenticated using ((select auth.uid()) = user_id);
