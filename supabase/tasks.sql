-- בירורים ומשימות להצעת שידוך.
-- להריץ פעם אחת ב-Supabase: SQL Editor → Run.
-- המפתח הציבורי של האפליקציה לא יכול ליצור טבלאות.

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  proposal_id uuid not null references public.proposals (id) on delete cascade,
  title text not null,
  is_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint tasks_title_not_blank check (char_length(btrim(title)) > 0),
  constraint tasks_title_length check (char_length(title) <= 200)
);

create index if not exists tasks_proposal_created_idx
  on public.tasks (proposal_id, is_completed, created_at);

create or replace function public.set_tasks_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tasks_set_updated_at on public.tasks;
create trigger tasks_set_updated_at
before update on public.tasks
for each row
execute function public.set_tasks_updated_at();

alter table public.tasks enable row level security;

drop policy if exists tasks_select_own on public.tasks;
create policy tasks_select_own
on public.tasks
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists tasks_insert_own on public.tasks;
create policy tasks_insert_own
on public.tasks
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.proposals
    where proposals.id = proposal_id
      and proposals.user_id = (select auth.uid())
  )
);

drop policy if exists tasks_update_own on public.tasks;
create policy tasks_update_own
on public.tasks
for update
to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists tasks_delete_own on public.tasks;
create policy tasks_delete_own
on public.tasks
for delete
to authenticated
using (user_id = (select auth.uid()));

grant select, insert, update, delete on public.tasks to authenticated;

notify pgrst, 'reload schema';
