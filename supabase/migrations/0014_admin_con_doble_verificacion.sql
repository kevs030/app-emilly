-- Auditoría F-05: escribir novedades y anuncios exige que el administrador haya entrado con
-- DOBLE VERIFICACIÓN (contraseña + código de la app de autenticación, nivel «aal2» del token).
-- Aunque alguien robe la contraseña, sin el móvil no puede publicar ni cambiar nada.
create or replace function public.is_admin_mfa() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_admin() and coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2';
$$;
revoke execute on function public.is_admin_mfa() from public;
grant execute on function public.is_admin_mfa() to anon, authenticated;

-- Novedades: leer borradores y escribir, solo con doble verificación.
drop policy if exists "news: leer publicadas" on public.news;
create policy "news: leer publicadas" on public.news for select to anon, authenticated using (published or (select public.is_admin_mfa()));
drop policy if exists "news: admin escribe" on public.news;
create policy "news: admin escribe" on public.news for all to authenticated using ((select public.is_admin_mfa())) with check ((select public.is_admin_mfa()));

-- Anuncios propios: crear, editar y borrar, solo con doble verificación.
drop policy if exists "sponsors: admin crea" on public.sponsors;
create policy "sponsors: admin crea" on public.sponsors for insert to authenticated with check ((select public.is_admin_mfa()));
drop policy if exists "sponsors: admin edita" on public.sponsors;
create policy "sponsors: admin edita" on public.sponsors for update to authenticated using ((select public.is_admin_mfa())) with check ((select public.is_admin_mfa()));
drop policy if exists "sponsors: admin borra" on public.sponsors;
create policy "sponsors: admin borra" on public.sponsors for delete to authenticated using ((select public.is_admin_mfa()));
