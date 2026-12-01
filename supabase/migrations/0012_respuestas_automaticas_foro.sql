-- Agente del foro (opción A): si en unas horas nadie ha respondido a una pregunta, A Posto responde.
-- Solo el servidor (service_role / postgres) puede usar assistant_reply: ni visitantes ni usuarios.
-- La respuesta se guarda a nombre de la cuenta de administración, firmada «A Posto · respuesta automática».

create or replace function public.forum_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
declare recent int;
begin
  -- Respuesta automática del sistema (solo desde assistant_reply): se respeta autor y nombre.
  if auth.uid() is null and current_setting('app.system_reply', true) = 'on' then
    return new;
  end if;
  new.author_id := auth.uid();
  select coalesce(display_name, 'Usuario') into new.author_name from public.profiles where id = auth.uid();
  new.author_name := coalesce(new.author_name, 'Usuario');
  if tg_table_name = 'forum_posts' then
    select count(*) into recent from public.forum_posts where author_id = auth.uid() and created_at > now() - interval '1 hour';
    if recent >= 5 then raise exception 'rate_limited'; end if;
  else
    select count(*) into recent from public.forum_comments where author_id = auth.uid() and created_at > now() - interval '1 hour';
    if recent >= 30 then raise exception 'rate_limited'; end if;
  end if;
  return new;
end;
$$;

create or replace function public.assistant_reply(p_post_id bigint, p_body text) returns bigint
language plpgsql security definer set search_path = '' as $$
declare admin_id uuid; new_id bigint;
begin
  if char_length(coalesce(p_body, '')) < 40 then raise exception 'body_too_short'; end if;
  if not exists (select 1 from public.forum_posts where id = p_post_id and not hidden) then raise exception 'post_not_found'; end if;
  select id into admin_id from public.profiles where role = 'admin' order by id limit 1;
  if admin_id is null then raise exception 'no_admin'; end if;
  perform set_config('app.system_reply', 'on', true);
  insert into public.forum_comments (post_id, author_id, author_name, body)
  values (p_post_id, admin_id, 'A Posto · respuesta automática', p_body)
  returning id into new_id;
  perform set_config('app.system_reply', 'off', true);
  return new_id;
end;
$$;
revoke execute on function public.assistant_reply(bigint, text) from public, anon, authenticated;
