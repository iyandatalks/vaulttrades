alter table public.member_website_requests
  add column if not exists custom_domain_verification_token text,
  add column if not exists custom_domain_verification_status text not null default 'not_required',
  add column if not exists custom_domain_verified_at timestamptz;

alter table public.member_website_requests
  drop constraint if exists member_website_requests_custom_domain_verification_status_check;

alter table public.member_website_requests
  add constraint member_website_requests_custom_domain_verification_status_check
  check (custom_domain_verification_status in ('not_required','pending','verified'));

update public.member_website_requests
set custom_domain_verification_status = case
  when domain_preference = 'custom_domain' then 'pending'
  else 'not_required'
end
where custom_domain_verification_status is null
   or custom_domain_verification_status = 'not_required' and domain_preference = 'custom_domain';
