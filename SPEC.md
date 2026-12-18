# Casino Night 02.01.2027 – Live Photo Wall + Ranking

Statyczna strona na **GitHub Pages** + **Supabase** (Storage, Postgres, Realtime, Auth).
Bez własnego serwera. Goście robią zdjęcia na LTE, bez domowego Wi-Fi.

## Co już jest w repo
- `supabase/setup.sql` – tabele `settings`, `photos`, `players`, `dossiers`, RLS, funkcje `add_photo(k,p,c,a)`, `uploads_open()`, `add_balance(pid,delta)`, bucket `party` (publiczny), polityki storage (anon może tylko INSERT do `guests/` gdy upload otwarty), realtime publication.
- `config.js` – URL + anon key Supabase, czasy trybów TV.
- `assets/common.js` – `window.Casino`: klient `sb`, `publicUrl(path)`, `resizeToJpeg(file)` (max 1600 px, JPEG 0.85), `uuid()`, `FAMILIES` (pik/kier/trefl), `fmt()`; tryb `?demo` bez Supabase.
- `assets/style.css` – styl złoto-czarny art deco (Cinzel + Inter, tło w kratkę, złote ramki).
- `upload.html` – **gotowe**: strona dla gości z kodu QR (`upload.html?k=KLUCZ`), przycisk „Zrób zdjęcie” (input capture), galeria, podgląd, podpis, imię w localStorage, upload do `party/guests/<uuid>.jpg` + `rpc('add_photo')`.

## Do zrobienia

### 1. `tv.html` – ekran na telewizor (1920×1080, pełny ekran, bez interakcji)
Parametry: `?k=KLUCZ` (do kodu QR), opcjonalnie `?only=ranking`, `?demo`.
- **Róg (prawy dolny), zawsze widoczny:** kod QR → `upload.html?k=KLUCZ` (biblioteka np. qrcodejs z cdnjs) + napis „📸 Zrób zdjęcie – pojawi się tutaj!”.
- **Mini-ranking (lewy dolny):** top 3 graczy z saldem, aktualizowany na żywo.
- **Rotacja trybów** (pomijaj tryby bez danych), czasy z `config.js`:
  1. *Pojedyncze* – N zdjęć po kolei na pełnym ekranie, powolny zoom (Ken Burns), podpis + autor na złotej belce.
  2. *Kolaż* – siatka 2×2 lub 3×3 z ostatnich zdjęć (+ przypięte), lekko pojawiające się kafelki.
  3. *Polaroidy* – zdjęcia w białych ramkach „spadają” na zielone/bordowe sukno pod losowym kątem i układają się w stos.
  4. *Ranking* – pełnoekranowa tabela graczy wg salda: miejsca 1–3 z medalami, avatar w kółku, symbol rodziny (♠ ♥ ♣), saldo w „💵”; animacja wjazdu.
  5. *Akta kasyna* – portret z `dossiers` po lewej, po prawej „AKTA KASYNA · POSZUKIWANY”, imię, tytuł, linie kartoteki (body podzielone po `\n`).
- **Nowe zdjęcie (realtime INSERT na `photos`)**: przerwij bieżący tryb, pokaż zdjęcie duże z banerem „🎰 NOWE ZDJĘCIE!” + autor/podpis przez `newPhotoSeconds`, potem wróć do rotacji. Kolejkuj, jeśli przyjdzie kilka.
- Realtime: `photos` (INSERT/UPDATE/DELETE – DELETE usuwa z puli), `players` (ranking), `dossiers`. Dodatkowo pełne odświeżenie danych co 60 s (fallback).
- Preload obrazów przed pokazaniem, płynne przejścia (fade), brak migania.
- `?demo` – wygenerowane dane testowe (placeholdery canvas), bez Supabase.

### 2. `admin.html` – panel Banku (telefon/laptop solenizanta)
- Logowanie `sb.auth.signInWithPassword` (konto założone ręcznie w Supabase; rejestracja wyłączona).
- **Ustawienia:** pokaż klucz uploadu, przełącznik „upload otwarty”, przycisk „wygeneruj nowy klucz”, gotowe linki: TV (`tv.html?k=…`) i upload (`upload.html?k=…`).
- **Zdjęcia:** siatka miniatur (najnowsze pierwsze), przyciski 📌 przypnij/odepnij i 🗑️ usuń (usuń wiersz + plik ze storage). Pobierz wszystkie (opcjonalnie: lista linków).
- **Gracze / ranking:** dodaj gracza (imię, rodzina, avatar → upload do `avatars/`), szybkie przyciski salda −500 / −100 / +100 / +500 / +1000 (`rpc('add_balance')`), pole „ustaw saldo”, usuń gracza. Lista sortowana wg salda.
- **Akta kasyna:** dodaj/edytuj/usuń wpis (imię, tytuł, kartoteka wielolinijkowa, zdjęcie → upload do `dossiers/`).
- Obrazy z admina też przez `resizeToJpeg` (avatary 512 px).

### 3. `index.html`
Prosta strona w stylu imprezy z linkiem „Zrób zdjęcie” wymagającym klucza (bez klucza: „Zeskanuj kod z TV”).

### 4. `README.md` (po polsku) – instrukcja krok po kroku
1. Supabase: nowy projekt → SQL Editor → wklej `setup.sql` → Run → zanotuj `upload_key`.
2. Auth → Providers → Email: **wyłącz „Allow new users to sign up”**, dodaj ręcznie swojego użytkownika (Authentication → Users → Add user).
3. Project Settings → API: skopiuj URL i anon key do `config.js`.
4. GitHub: repo → Settings → Pages → Deploy from branch `main` / root.
5. TV: laptop przez HDMI albo przeglądarka smart TV → `https://<login>.github.io/<repo>/tv.html?k=KLUCZ` → F11.
6. Dzień przed imprezą: otwórz projekt w Supabase (darmowe projekty usypiają po tygodniu bez ruchu).
7. Po imprezie: Storage → `party/guests` → pobierz zdjęcia; wyłącz upload w adminie; projekt może zasnąć.

## Wymagania
- Czysty HTML/CSS/JS, bez bundlera; CDN: `@supabase/supabase-js@2` (jsDelivr), qrcodejs (cdnjs), Google Fonts.
- Wszystkie teksty po polsku, styl spójny z `assets/style.css` (czarne tło, złoto `#d4af5f`, czerwień `#cd1e2d`, Cinzel).
- Repo jest publiczne → **żadnych zdjęć gości w repo**; wszystkie obrazy tylko w Supabase.
- Testy: tryb `?demo` dla `tv.html` (zrzuty każdego trybu 1920×1080) i `upload.html` (viewport mobilny).
