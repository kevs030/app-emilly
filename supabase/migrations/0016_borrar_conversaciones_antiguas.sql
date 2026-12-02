-- F-15: las conversaciones con el asistente sin actividad durante 12 meses se borran solas.
-- «Actividad» = el último mensaje (la app no actualiza updated_at). Los mensajes se borran en cascada.
create extension if not exists pg_cron;

create or replace function public.purge_old_ai_conversations()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare n integer;
begin
  delete from public.ai_conversations c
   where greatest(c.updated_at,
                  coalesce((select max(m.created_at) from public.ai_messages m where m.conversation_id = c.id), c.created_at))
         < now() - interval '12 months';
  get diagnostics n = row_count;
  return n;
end $$;

revoke all on function public.purge_old_ai_conversations() from public, anon, authenticated;

select cron.unschedule(jobid) from cron.job where jobname = 'borrar-conversaciones-antiguas';
select cron.schedule('borrar-conversaciones-antiguas', '17 3 * * *', 'select public.purge_old_ai_conversations()');
