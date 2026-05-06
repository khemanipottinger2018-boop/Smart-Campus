-- Run this in the Supabase SQL editor

-- profiles
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  first_name  text not null,
  last_name   text not null,
  role        text not null check (role in ('student', 'lecturer', 'admin')),
  department  text,
  created_at  timestamptz not null default now()
);

-- announcements
create table if not exists public.announcements (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  body        text not null,
  created_by  uuid not null references public.profiles(id) on delete cascade,
  priority    text not null default 'low' check (priority in ('low', 'medium', 'high')),
  is_global   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- announcement_targets
create table if not exists public.announcement_targets (
  id                uuid primary key default gen_random_uuid(),
  announcement_id   uuid not null references public.announcements(id) on delete cascade,
  target_role       text check (target_role in ('student', 'lecturer', 'admin')),
  target_department text,
  target_user_id    uuid references public.profiles(id) on delete cascade
);

-- announcement_reads
create table if not exists public.announcement_reads (
  id               uuid primary key default gen_random_uuid(),
  announcement_id  uuid not null references public.announcements(id) on delete cascade,
  user_id          uuid not null references public.profiles(id) on delete cascade,
  read_at          timestamptz not null default now(),
  unique (announcement_id, user_id)
);

-- RLS
alter table public.profiles          enable row level security;
alter table public.announcements     enable row level security;
alter table public.announcement_targets enable row level security;
alter table public.announcement_reads   enable row level security;

-- profiles: users manage their own
create policy "Users can view all profiles"
  on public.profiles for select using (true);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- announcements: anyone authenticated can read; only lecturers/admins can write
create policy "Authenticated users can view announcements"
  on public.announcements for select using (auth.role() = 'authenticated');

create policy "Lecturers and admins can create announcements"
  on public.announcements for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('lecturer', 'admin')
    )
  );

-- announcement_targets: readable by all authenticated
create policy "Authenticated users can view targets"
  on public.announcement_targets for select using (auth.role() = 'authenticated');

create policy "Lecturers and admins can insert targets"
  on public.announcement_targets for insert with check (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role in ('lecturer', 'admin')
    )
  );

-- announcement_reads: each user manages their own
create policy "Users can view own reads"
  on public.announcement_reads for select using (auth.uid() = user_id);

create policy "Users can insert own reads"
  on public.announcement_reads for insert with check (auth.uid() = user_id);

-- Enable realtime for announcements
alter publication supabase_realtime add table public.announcements;
