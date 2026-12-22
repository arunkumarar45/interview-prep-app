-- No owner can be inferred safely for historical questions.
begin;
set local lock_timeout = '4s';
alter table public.question_bank add column user_id uuid references auth.users(id) on delete cascade;
create index question_bank_user_id_idx on public.question_bank(user_id);
drop policy "authenticated users can read question bank" on public.question_bank;
create policy question_owner_read on public.question_bank for select to authenticated
using ((select auth.uid()) = user_id);
commit;
