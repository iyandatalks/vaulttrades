alter table public.member_website_requests
  add column if not exists story_video_url text,
  add column if not exists story_media_type text not null default 'image'
    check (story_media_type in ('image','video'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'partner-website-media',
  'partner-website-media',
  true,
  52428800,
  array['image/jpeg','image/png','image/webp','video/mp4','video/webm','video/quicktime']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;
