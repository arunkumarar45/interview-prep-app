begin;
set local lock_timeout = '3s';
alter table public.quiz_attempts
  drop constraint quiz_attempts_user_id_fkey,
  add constraint quiz_attempts_user_id_fkey foreign key (user_id)
  references auth.users(id) on delete cascade;
alter table public.interview_sessions
  drop constraint interview_sessions_user_id_fkey,
  add constraint interview_sessions_user_id_fkey foreign key (user_id)
  references auth.users(id) on delete cascade;
alter table public.resumes
  drop constraint resumes_user_id_fkey,
  add constraint resumes_user_id_fkey foreign key (user_id)
  references auth.users(id) on delete cascade;
commit;
