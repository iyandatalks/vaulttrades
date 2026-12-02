alter table public.community_join_intents
  add column if not exists display_name text,
  add column if not exists username text,
  add column if not exists avatar_url text;

alter table public.community_member_names
  add column if not exists username text,
  add column if not exists avatar_url text;

create unique index if not exists community_member_names_username_lower_key
  on public.community_member_names (lower(username))
  where username is not null and length(trim(username)) > 0;

create unique index if not exists community_join_intents_pending_username_lower_key
  on public.community_join_intents (lower(username))
  where status = 'pending' and username is not null and length(trim(username)) > 0;

update public.community_member_names cmn
set is_approved = true, updated_at = now()
where exists (
  select 1
  from public.users u
  join public.product_licenses pl on pl.user_id = u.id
  where u.auth_user_id = cmn.auth_user_id
    and pl.entitlement_code = 'community'
    and pl.status = 'active'
    and pl.start_at <= now()
    and pl.end_at is null
);
