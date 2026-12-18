CREATE OR REPLACE FUNCTION public.bm_quiz_submit(p_attempt uuid, p_answers jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$ declare r public.bm_quiz_attempts; rt int; t int; n int; begin select * into r from public.bm_quiz_attempts where id=p_attempt and user_id=auth.uid(); if not found then raise exception 'ATTEMPT_NOT_FOUND'; end if; if r.finished_at is not null then raise exception 'ALREADY_SUBMITTED'; end if; rt:=public.bm_quiz_right(r.qids,p_answers); t:=cardinality(r.qids); select count(*) into n from public.bm_quiz_attempts where user_id=auth.uid() and lesson=r.lesson and finished_at is not null; update public.bm_quiz_attempts set finished_at=now(), right_count=rt, total=t, passed=(rt>=ceil(t*0.7)) where id=p_attempt; return jsonb_build_object('score',rt,'total',t,'correct_ids',public.bm_quiz_correct(r.qids,p_answers),'attempt_no',n+1,'attempts_left',greatest(0,3-n-1),'passed',rt>=ceil(t*0.7)); end $function$
