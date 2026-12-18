# 🎰 Casino Night – ściana zdjęć i ranking na żywo

Goście skanują kod QR z telewizora, robią zdjęcie telefonem (wystarczy LTE), a ono po chwili pojawia się na ekranie. Bank prowadzi ranking graczy z telefonu.

| Strona | Dla kogo |
|---|---|
| `tv.html?k=KLUCZ` | telewizor |
| `upload.html?k=KLUCZ` | goście (z kodu QR) |
| `admin.html` | Bank: salda, moderacja zdjęć, akta, klucz |
| `index.html` | strona startowa |

Statyczne HTML/CSS/JS na GitHub Pages + Supabase. Nic się nie buduje.

## Konfiguracja krok po kroku

### 1. Supabase – projekt i konto Banku
1. Na [supabase.com](https://supabase.com) utwórz nowy projekt (region w Europie, np. Frankfurt).
2. **Authentication → Sign In / Providers**: wyłącz **„Allow new users to sign up”**.
3. **Authentication → Users → Add user → Create new user**: podaj swój e-mail i mocne hasło, zaznacz **Auto Confirm User**.

### 2. Supabase – baza
1. **SQL Editor → New query**: wklej cały plik [`supabase/setup.sql`](supabase/setup.sql) → **Run**.
2. Wynik pokaże `upload_key` (klucz do linków) oraz `admin` (Twój e-mail).
   Jeśli `admin` jest puste, konto z kroku 1 jeszcze nie istniało – załóż je i uruchom skrypt ponownie.

Skrypt można uruchamiać wielokrotnie, nie kasuje danych. Adminem zostaje najstarsze konto w projekcie.

### 3. Klucze w `config.js`
W ustawieniach projektu (**Project Settings → API Keys** / **Data API**) skopiuj:
- **Project URL** → `SUPABASE_URL`
- klucz **anon public** albo nowszy **publishable** (`sb_publishable_…`) → `SUPABASE_ANON_KEY`

⚠️ Nigdy nie wklejaj klucza `service_role` ani `sb_secret_…` – repo jest publiczne, a taki klucz omija wszystkie zabezpieczenia.

### 4. GitHub Pages
1. Utwórz publiczne repo i wypchnij pliki na gałąź `main`.
2. **Settings → Pages → Deploy from a branch → `main` / `/ (root)` → Save**.
3. Po minucie–dwóch strona działa pod `https://<login>.github.io/<repo>/`.

Commity w publicznym repo pokazują Twój adres e-mail. Jeśli tego nie chcesz, ustaw w gicie adres `…@users.noreply.github.com` (GitHub → Settings → Emails).

### 5. Telewizor
1. Otwórz `admin.html`, zaloguj się i w zakładce **⚙️ Opcje** skopiuj gotowy link do TV.
2. Otwórz go na laptopie podłączonym przez HDMI (najpewniejsze, Chrome/Edge) albo w przeglądarce telewizora.
3. Zadziała też przeglądarka Edge na Xboksie. Treść ma 5% marginesu, więc telewizor jej nie obetnie.
4. Naciśnij **F11**. Wyłącz usypianie laptopa w ustawieniach zasilania.

## Przed imprezą
- **Dzień wcześniej otwórz projekt w panelu Supabase.** Darmowe projekty są usypiane po około tygodniu bez ruchu; uśpiony trzeba wznowić i chwilę poczekać.
- Zrób próbę generalną: zdjęcie telefonem **na LTE**, sprawdź TV, potem usuń je w panelu.
- Dodaj graczy i akta kasyna.
- Do dnia imprezy trzymaj **upload zamknięty** (⚙️ Opcje). Nie zapomnij go otworzyć!

## W trakcie
- **🏆 Gracze** – przyciski ± albo własna kwota: **Dodaj / Odejmij / Ustaw dokładnie**. Po każdej zmianie przez 5 s można kliknąć **Cofnij**. Stuknięcie w kółko gracza (📷) ustawia mu awatar z aparatu lub galerii. ✏️ otwiera edycję i usuwanie gracza.
- Na TV saldo przewija się jak licznik, wiersze zamieniają się miejscami, a zmiana na 1. miejscu wywołuje ekran **👑 NOWY LIDER** (przy remisie – nie).
- **📸 Zdjęcia** – 🗑️ usuwa zdjęcie na stałe i natychmiast zdejmuje je z ekranu; 📌 sprawia, że pokazuje się częściej.
- Klucz wyciekł? **Wygeneruj nowy klucz** i otwórz na TV nowy link (stary kod QR przestaje działać).

## Po imprezie
1. ⚙️ Opcje → zamknij upload.
2. 📸 Zdjęcia → **Pobierz wszystkie (ZIP)**, najlepiej na laptopie. Zapasowo: Supabase → Storage → `party/guests`.
3. Gdy masz już kopię, usuń projekt w Supabase albo opróżnij bucket – dopóki istnieje, zdjęcia są dostępne w sieci.

## Prywatność i bezpieczeństwo
- Gość może tylko dodać zdjęcie: funkcja `add_photo()` sprawdza klucz z kodu QR i to, czy upload jest otwarty. Zmieniać i usuwać może wyłącznie konto z tabeli `admins`.
- **Zdjęcia nie są tajne.** Adres projektu i klucz anon są w publicznym repo, więc osoba techniczna, która je znajdzie, może odczytać listę zdjęć, graczy i akt. Uprzedź gości, a po imprezie posprzątaj.
- Przy otwartym uploadzie taka osoba mogłaby też wrzucać pliki JPEG (do 5 MB) do magazynu bez klucza QR. **Nie trafią na TV**, ale zajmą miejsce – stąd rada, by otwierać upload tylko na czas imprezy.
- Do repo nie dodawaj zdjęć gości. `.gitignore` blokuje typowe pliki graficzne.

## Tryb demo i dostosowanie
- `tv.html?demo`, `admin.html?demo` i `upload.html?demo` działają bez Supabase, na wygenerowanych danych. Lokalnie: `python -m http.server 8000` → `http://localhost:8000/tv.html?demo`.
- `&only=single|collage|polaroid|ranking|dossier|new|leader` pokazuje tylko jeden tryb, np. `tv.html?k=KLUCZ&only=ranking` na drugi ekran.
- Tytuł, datę i czasy trybów ustawisz w `config.js`.

## Gdy coś nie działa
| Objaw | Co sprawdzić |
|---|---|
| „Nie udało się wysłać” u gościa | Czy upload jest otwarty i czy TV pokazuje aktualny klucz |
| TV: „Brak klucza w adresie” | Otwórz link skopiowany z panelu Banku |
| TV pokazuje tylko ekran powitalny | Dane w `config.js`; czy projekt Supabase nie jest uśpiony |
| Zdjęcia pojawiają się z opóźnieniem do minuty | Realtime nie działa (np. blokuje go sieć) – działa zapasowe odświeżanie co 60 s |
| „To konto nie jest administratorem” | Uruchom ponownie `setup.sql` i sprawdź kolumnę `admin` |
