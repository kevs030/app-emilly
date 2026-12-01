-- Auditoría F-02: las 3 preguntas de regalo se dan al CONFIRMAR el correo (o el teléfono), no al crear la cuenta.
-- Así crear cuentas falsas en masa no regala preguntas. Las cuentas que ya existen no cambian.

-- Al crear el perfil: monedero vacío; si la cuenta ya está confirmada (p. ej. por teléfono), regalo inmediato.
create or replace function public.ai_wallet_create() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.ai_wallets (user_id, credits) values (new.id, 0) on conflict do nothing;
  if exists (select 1 from auth.users u where u.id = new.id and (u.email_confirmed_at is not null or u.phone_confirmed_at is not null)) then
    perform public.ai_signup_gift(new.id);
  end if;
  return new;
end;
$$;

-- Regalo de bienvenida, una sola vez por cuenta.
create or replace function public.ai_signup_gift(p_user uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.ai_credit_ledger where user_id = p_user and reason = 'signup') then return; end if;
  insert into public.ai_credit_ledger (user_id, delta, reason, ref) values (p_user, 3, 'signup', 'signup:' || p_user::text)
  on conflict do nothing;
  if found then
    insert into public.ai_wallets (user_id, credits) values (p_user, 3)
    on conflict (user_id) do update set credits = public.ai_wallets.credits + 3, updated_at = now();
  end if;
end;
$$;
revoke execute on function public.ai_signup_gift(uuid) from public, anon, authenticated;

-- Cuando la cuenta se confirma (correo o teléfono), se da el regalo.
create or replace function public.ai_gift_on_confirm() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (old.email_confirmed_at is null and new.email_confirmed_at is not null)
     or (old.phone_confirmed_at is null and new.phone_confirmed_at is not null) then
    perform public.ai_signup_gift(new.id);
  end if;
  return new;
end;
$$;
revoke execute on function public.ai_gift_on_confirm() from public, anon, authenticated;
drop trigger if exists ai_gift_on_confirm on auth.users;
create trigger ai_gift_on_confirm after update of email_confirmed_at, phone_confirmed_at on auth.users
  for each row execute function public.ai_gift_on_confirm();

alter table public.ai_wallets alter column credits set default 0;
