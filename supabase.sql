-- Digital Diario v2 — da eseguire una volta in Supabase → SQL Editor → New query → Run.
-- Una riga per utente con tutto il suo diario (JSON). Ognuno vede e modifica solo la propria.

create table if not exists public.diari (
  user_id    uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.diari enable row level security;

drop policy if exists "leggo il mio diario"     on public.diari;
drop policy if exists "creo il mio diario"      on public.diari;
drop policy if exists "aggiorno il mio diario"  on public.diari;
drop policy if exists "cancello il mio diario"  on public.diari;

create policy "leggo il mio diario"    on public.diari for select to authenticated using ((select auth.uid()) = user_id);
create policy "creo il mio diario"     on public.diari for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "aggiorno il mio diario" on public.diari for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "cancello il mio diario" on public.diari for delete to authenticated using ((select auth.uid()) = user_id);

revoke all on public.diari from anon;
grant select, insert, update, delete on public.diari to authenticated;
