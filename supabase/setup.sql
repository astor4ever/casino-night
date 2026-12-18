-- =====================================================================
--  CASINO NIGHT 02.01.2027 – konfiguracja Supabase
--
--  KOLEJNOŚĆ:
--   1. Authentication → wyłącz rejestrację („Allow new users to sign up”).
--   2. Authentication → Users → Add user: załóż swoje konto Banku.
--   3. Wklej CAŁY ten plik w SQL Editor → Run.
--  Skrypt można bezpiecznie uruchomić ponownie (nie kasuje danych).
--
--  KTO CO MOŻE:
--   anon (goście, TV)  – czyta zdjęcia, graczy i akta; dodaje zdjęcie TYLKO
--                        przez add_photo() z kluczem z kodu QR; wrzuca pliki
--                        tylko do guests/<uuid>.jpg i tylko przy otwartym uploadzie.
--   zalogowany admin   – wszystko (musi być w tabeli admins).
--   zalogowany nie-admin – nic ponad to, co anon.
-- =====================================================================

-- ---------- Administratorzy ----------
-- Samo zalogowanie NIE daje uprawnień: gdyby rejestracja została przez
-- pomyłkę włączona, obce konto i tak niczego nie zmieni.
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;   -- brak polityk = brak dostępu przez API

-- Pierwsze uruchomienie: adminem zostaje najstarsze konto w projekcie.
insert into public.admins (user_id)
select id from auth.users
where not exists (select 1 from public.admins)
order by created_at
limit 1;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ---------- Ustawienia (klucz uploadu, włącznik) ----------
create table if not exists public.settings (
  id              int primary key default 1 check (id = 1),
  upload_key      text    not null check (length(upload_key) >= 8),
  upload_enabled  boolean not null default true
);
insert into public.settings (upload_key)
values (substr(replace(gen_random_uuid()::text, '-', ''), 1, 12))
on conflict (id) do nothing;

alter table public.settings enable row level security;
drop policy if exists "admin settings" on public.settings;
create policy "admin settings" on public.settings
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- Zdjęcia gości ----------
create table if not exists public.photos (
  id          uuid primary key default gen_random_uuid(),
  path        text not null,
  caption     text,
  author      text,
  pinned      boolean not null default false,
  created_at  timestamptz not null default now()
);
create unique index if not exists photos_path_key on public.photos (path);
create index if not exists photos_created_at_idx on public.photos (created_at desc);

alter table public.photos enable row level security;
drop policy if exists "public read photos" on public.photos;
create policy "public read photos" on public.photos for select to anon, authenticated using (true);
drop policy if exists "admin photos" on public.photos;
create policy "admin photos" on public.photos
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- Gracze / ranking ----------
create table if not exists public.players (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  balance      integer not null default 0,
  family       text check (family in ('pik', 'kier', 'trefl')),   -- albo null
  avatar_path  text,
  created_at   timestamptz not null default now()
);
alter table public.players enable row level security;
drop policy if exists "public read players" on public.players;
create policy "public read players" on public.players for select to anon, authenticated using (true);
drop policy if exists "admin players" on public.players;
create policy "admin players" on public.players
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- Akta kasyna (portrety AI z kartoteką) ----------
create table if not exists public.dossiers (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  title       text,               -- np. "Poszukiwany za: blef na parze dwójek"
  body        text,               -- kolejne linie kartoteki (każda w nowej linii)
  image_path  text,
  created_at  timestamptz not null default now()
);
alter table public.dossiers enable row level security;
drop policy if exists "public read dossiers" on public.dossiers;
create policy "public read dossiers" on public.dossiers for select to anon, authenticated using (true);
drop policy if exists "admin dossiers" on public.dossiers;
create policy "admin dossiers" on public.dossiers
  for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- Uprawnienia do tabel (GRANT) ----------
-- Jawnie, bo nowe projekty Supabase nie muszą już nadawać ich automatycznie,
-- a starsze nadają anon za dużo. RLS powyżej działa dodatkowo.
revoke all on public.admins, public.settings, public.photos, public.players, public.dossiers
  from public, anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.photos, public.players, public.dossiers to anon;
grant select, insert, update, delete
  on public.settings, public.photos, public.players, public.dossiers to authenticated;

-- ---------- Funkcje ----------
-- czy upload jest otwarty (używane przez politykę storage)
create or replace function public.uploads_open()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select upload_enabled from public.settings where id = 1), false)
$$;
revoke execute on function public.uploads_open() from public;
grant execute on function public.uploads_open() to anon, authenticated;

-- dodanie zdjęcia przez gościa – sprawdza klucz z kodu QR
create or replace function public.add_photo(k text, p text, c text, a text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_id uuid;
begin
  if not exists (select 1 from public.settings where id = 1 and upload_enabled and upload_key = k) then
    raise exception 'upload zamkniety albo zly klucz';
  end if;
  if p is null or p !~ '^guests/[0-9a-f-]{36}\.jpg$' then
    raise exception 'zla sciezka';
  end if;
  -- plik musi już być w storage, inaczej TV dostałby pusty obraz
  if not exists (select 1 from storage.objects where bucket_id = 'party' and name = p) then
    raise exception 'brak pliku';
  end if;
  insert into public.photos (path, caption, author)
  values (p, left(nullif(trim(c), ''), 120), left(nullif(trim(a), ''), 40))
  returning id into new_id;
  return new_id;
end $$;
revoke execute on function public.add_photo(text, text, text, text) from public;
grant execute on function public.add_photo(text, text, text, text) to anon, authenticated;

-- atomowa zmiana salda (tylko admin – security invoker, więc pilnuje tego RLS)
create or replace function public.add_balance(pid uuid, delta integer)
returns integer language sql security invoker set search_path = '' as $$
  update public.players set balance = balance + delta where id = pid returning balance
$$;
-- "from public" jest konieczne: Postgres domyślnie daje EXECUTE wszystkim
revoke execute on function public.add_balance(uuid, integer) from public, anon;
grant execute on function public.add_balance(uuid, integer) to authenticated;

-- ustawienie dokładnego salda (tylko admin, te same zasady)
create or replace function public.set_balance(pid uuid, value integer)
returns integer language sql security invoker set search_path = '' as $$
  update public.players set balance = set_balance.value where id = pid returning balance
$$;
revoke execute on function public.set_balance(uuid, integer) from public, anon;
grant execute on function public.set_balance(uuid, integer) to authenticated;

-- ---------- Storage: publiczny bucket na zdjęcia ----------
-- Obie strony wysyłają wyłącznie JPEG po zmniejszeniu (zwykle < 1 MB).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('party', 'party', true, 5242880, array['image/jpeg'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "guests upload when open" on storage.objects;
create policy "guests upload when open" on storage.objects
  for insert to anon
  with check (bucket_id = 'party' and name ~ '^guests/[0-9a-f-]{36}\.jpg$' and public.uploads_open());

drop policy if exists "admin manage party" on storage.objects;
create policy "admin manage party" on storage.objects
  for all to authenticated
  using (bucket_id = 'party' and (select public.is_admin()))
  with check (bucket_id = 'party' and (select public.is_admin()));

-- ---------- Realtime (TV odświeża się na żywo) ----------
do $$ begin
  begin alter publication supabase_realtime add table public.photos;   exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.players;  exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.dossiers; exception when duplicate_object then null; end;
end $$;

-- ---------- Wynik ----------
-- admin = NULL? Konto Banku nie istniało w chwili uruchomienia:
-- załóż je (krok 2) i uruchom ten plik jeszcze raz.
select s.upload_key,
       (select string_agg(u.email::text, ', ') from public.admins a join auth.users u on u.id = a.user_id) as admin
from public.settings s;
