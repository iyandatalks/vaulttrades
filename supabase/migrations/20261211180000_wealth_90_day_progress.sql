create table if not exists public.wealth_90_day_progress (
  user_id uuid not null references public.users(id) on delete cascade,
  day integer not null check (day between 1 and 90),
  opened_at timestamptz,
  journalled_at timestamptz,
  completed_at timestamptz,
  xp_points integer not null default 0 check (xp_points between 0 and 20),
  updated_at timestamptz not null default now(),
  primary key (user_id, day)
);

alter table public.wealth_90_day_progress enable row level security;

drop policy if exists wealth_90_day_progress_select_own on public.wealth_90_day_progress;
create policy wealth_90_day_progress_select_own
on public.wealth_90_day_progress for select to authenticated
using (exists (
  select 1 from public.users u
  where u.id = wealth_90_day_progress.user_id
    and u.auth_user_id = (select auth.uid())
));

drop policy if exists wealth_90_day_progress_insert_own on public.wealth_90_day_progress;
create policy wealth_90_day_progress_insert_own
on public.wealth_90_day_progress for insert to authenticated
with check (exists (
  select 1 from public.users u
  where u.id = wealth_90_day_progress.user_id
    and u.auth_user_id = (select auth.uid())
));

drop policy if exists wealth_90_day_progress_update_own on public.wealth_90_day_progress;
create policy wealth_90_day_progress_update_own
on public.wealth_90_day_progress for update to authenticated
using (exists (
  select 1 from public.users u
  where u.id = wealth_90_day_progress.user_id
    and u.auth_user_id = (select auth.uid())
))
with check (exists (
  select 1 from public.users u
  where u.id = wealth_90_day_progress.user_id
    and u.auth_user_id = (select auth.uid())
));

grant select, insert, update on public.wealth_90_day_progress to authenticated;
