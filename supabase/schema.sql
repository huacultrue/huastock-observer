-- 华股观澜：Supabase 数据库、权限与视频存储初始化
-- 在 Supabase Dashboard > SQL Editor 中整段执行一次。

create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

create table if not exists public.videos (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 120),
  summary text not null check (char_length(summary) between 2 and 500),
  keyword text,
  video_url text not null,
  cover text not null default 'strategy' check (cover in ('strategy', 'industry', 'company')),
  duration integer not null default 0 check (duration >= 0),
  status text not null default 'published' check (status in ('draft', 'published', 'hidden')),
  published_at timestamptz not null default now(),
  created_by uuid not null default auth.uid() references auth.users(id),
  created_at timestamptz not null default now()
);

create index if not exists videos_published_at_idx
  on public.videos (published_at desc);

alter table public.videos enable row level security;

drop policy if exists "Public can read published videos" on public.videos;
create policy "Public can read published videos"
  on public.videos for select
  using (status = 'published');

drop policy if exists "Admins can insert videos" on public.videos;
create policy "Admins can insert videos"
  on public.videos for insert
  to authenticated
  with check (public.is_admin() and created_by = auth.uid());

drop policy if exists "Admins can update videos" on public.videos;
create policy "Admins can update videos"
  on public.videos for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "Admins can delete videos" on public.videos;
create policy "Admins can delete videos"
  on public.videos for delete
  to authenticated
  using (public.is_admin());

create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 40),
  contact text,
  question text not null check (char_length(question) between 6 and 1000),
  article_slug text,
  answer text,
  is_visible boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.questions enable row level security;

drop policy if exists "Anyone can submit a question" on public.questions;
create policy "Anyone can submit a question"
  on public.questions for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 40
    and char_length(question) between 6 and 1000
    and is_visible = false
    and answer is null
  );

drop policy if exists "Admins can read and moderate questions" on public.questions;
create policy "Admins can read and moderate questions"
  on public.questions for select
  to authenticated
  using (public.is_admin());

drop policy if exists "Admins can update questions" on public.questions;
create policy "Admins can update questions"
  on public.questions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- 公开视图只暴露可展示字段，绝不公开 contact。
create or replace view public.public_questions
with (security_barrier = true)
as
select id, name, question, article_slug, answer, created_at
from public.questions
where is_visible = true;

revoke all on public.public_questions from anon, authenticated;
grant select on public.public_questions to anon, authenticated;

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  email text not null check (char_length(email) between 3 and 160),
  phone text,
  topic text not null default '其他',
  message text not null check (char_length(message) between 6 and 2000),
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

drop policy if exists "Anyone can send a contact message" on public.contact_messages;
create policy "Anyone can send a contact message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (
    char_length(name) between 1 and 80
    and char_length(email) between 3 and 160
    and char_length(message) between 6 and 2000
  );

drop policy if exists "Admins can read contact messages" on public.contact_messages;
create policy "Admins can read contact messages"
  on public.contact_messages for select
  to authenticated
  using (public.is_admin());

insert into storage.buckets (id, name, public)
values ('video-clips', 'video-clips', true)
on conflict (id) do update set public = true;

drop policy if exists "Public can watch video clips" on storage.objects;
create policy "Public can watch video clips"
  on storage.objects for select
  using (bucket_id = 'video-clips');

drop policy if exists "Admins can upload video clips" on storage.objects;
create policy "Admins can upload video clips"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'video-clips' and public.is_admin());

drop policy if exists "Admins can update video clips" on storage.objects;
create policy "Admins can update video clips"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'video-clips' and public.is_admin())
  with check (bucket_id = 'video-clips' and public.is_admin());

drop policy if exists "Admins can delete video clips" on storage.objects;
create policy "Admins can delete video clips"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'video-clips' and public.is_admin());

-- 执行完成后，在 Authentication > Users 手动创建管理员邮箱与密码。
-- 复制该用户的 UUID，然后执行：
-- insert into public.admins (user_id) values ('在这里粘贴用户UUID');

