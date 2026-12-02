-- F-11: las respuestas automáticas del foro ya no se guardan a nombre de la cuenta de administración.
-- Ahora no tienen autor (author_id vacío) y llevan la firma «A Posto · respuesta automática».
-- Los usuarios no pueden crear comentarios sin autor: la política de inserción exige author_id = auth.uid().
alter table public.forum_comments alter column author_id drop not null;

create or replace function public.assistant_reply(p_post_id bigint, p_body text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare new_id bigint;
begin
  if char_length(coalesce(p_body, '')) < 40 then raise exception 'body_too_short'; end if;
  if not exists (select 1 from public.forum_posts where id = p_post_id and not hidden) then raise exception 'post_not_found'; end if;
  perform set_config('app.system_reply', 'on', true);
  insert into public.forum_comments (post_id, author_id, author_name, body)
  values (p_post_id, null, 'A Posto · respuesta automática', p_body)
  returning id into new_id;
  perform set_config('app.system_reply', 'off', true);
  return new_id;
end;
$$;
revoke execute on function public.assistant_reply(bigint, text) from public, anon, authenticated;

-- Las respuestas automáticas ya publicadas pasan a no tener autor.
update public.forum_comments set author_id = null where author_name = 'A Posto · respuesta automática';
