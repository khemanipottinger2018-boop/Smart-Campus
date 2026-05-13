-- ── 1. Add expires_at column ─────────────────────────────────
alter table public.announcements
  add column if not exists expires_at timestamptz;

-- ── 2. Back-fill existing rows ────────────────────────────────
update public.announcements
set expires_at = case
  when priority = 'low' then created_at + interval '24 hours'
  else created_at + interval '7 days'
end
where expires_at is null;

-- ── 3. RLS — creators and admins can delete ───────────────────
create policy "Creators and admins can delete announcements"
  on public.announcements for delete using (
    auth.uid() = created_by
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
