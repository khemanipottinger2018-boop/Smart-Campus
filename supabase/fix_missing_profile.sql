-- Run this if Step 2 above returns 0 rows but Step 3 shows your user.
-- Replace the values with your actual details.

insert into public.profiles (id, first_name, last_name, role, department)
select
  id,
  'Your First Name',   -- replace
  'Your Last Name',    -- replace
  'admin',             -- or 'lecturer'
  null
from auth.users
where email = 'your@email.com'  -- replace with your email
on conflict (id) do nothing;

-- Verify it worked
select * from public.profiles;
