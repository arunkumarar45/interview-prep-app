begin;
set local lock_timeout = '4s';
alter table public.question_bank
  drop constraint question_bank_domain_check,
  add constraint question_bank_domain_check check (domain in ('technical','hr','project','resume'));
alter table public.learning_events
  drop constraint learning_events_domain_check,
  add constraint learning_events_domain_check check (domain in ('technical','hr','project','resume'));
alter table public.competency_scores
  drop constraint competency_scores_domain_check,
  add constraint competency_scores_domain_check check (domain in ('technical','hr','project','resume'));
alter table public.misconceptions
  drop constraint misconceptions_domain_check,
  add constraint misconceptions_domain_check check (domain in ('technical','hr','project','resume'));
commit;
