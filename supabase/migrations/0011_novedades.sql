-- «Novedades»: noticias útiles para migrantes, siempre con fuente oficial.
-- Se crean como borrador (published = false) y solo se ven cuando el administrador las publica en /admin.
create table if not exists public.news (
  id bigserial primary key,
  title text not null check (char_length(title) between 5 and 120),
  body text not null check (char_length(body) between 20 and 1200),
  source_name text not null check (char_length(source_name) between 2 and 80),
  source_url text not null check (source_url like 'https://%' and char_length(source_url) <= 500),
  video_url text check (video_url is null or (video_url like 'https://%' and char_length(video_url) <= 500)),
  -- Traducciones opcionales: {"it": {"title": "...", "body": "..."}, ...}
  translations jsonb not null default '{}'::jsonb check (jsonb_typeof(translations) = 'object'),
  published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists news_published_at on public.news (published, published_at desc);
alter table public.news enable row level security;
drop policy if exists "news: leer publicadas" on public.news;
create policy "news: leer publicadas" on public.news for select to anon, authenticated using (published or public.is_admin());
drop policy if exists "news: admin escribe" on public.news;
create policy "news: admin escribe" on public.news for all to authenticated using (public.is_admin()) with check (public.is_admin());
revoke insert, update, delete on public.news from anon;
