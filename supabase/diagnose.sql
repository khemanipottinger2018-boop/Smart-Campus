-- ── Step 1: Check if your tables exist ───────────────────────
select table_name
from information_schema.tables
where table_schema = 'public'
order by table_name;

-- ── Step 2: Check if any profiles exist ──────────────────────
select id, first_name, last_name, role from public.profiles;

-- ── Step 3: Check existing auth users ────────────────────────
select id, email from auth.users;

-- ── Step 4: Check RLS policies on announcements ──────────────
select policyname, cmd, qual, with_check
from pg_policies
where tablename = 'announcements';

-- ── Step 5: Check realtime publication ───────────────────────
select tablename
from pg_publication_tables
where pubname = 'supabase_realtime';
