// ================================================================
//  Uzupełnij po założeniu projektu w Supabase
//  (Project Settings → API → Project URL / anon public key).
//  Klucz "anon" jest publiczny z założenia – dostęp chronią reguły RLS.
// ================================================================
window.CASINO_CONFIG = {
  SUPABASE_URL: "https://TWOJ-PROJEKT.supabase.co",
  SUPABASE_ANON_KEY: "WKLEJ-TUTAJ-ANON-KEY",

  EVENT_TITLE: "CASINO NIGHT",
  EVENT_DATE: "02 · 01 · 2027",

  // Czasy na TV (sekundy)
  TV: {
    singleSeconds: 7,      // jedno zdjęcie na pełnym ekranie
    singleCount: 4,        // ile zdjęć pod rząd w trybie pojedynczym
    collageSeconds: 12,
    polaroidSeconds: 14,
    rankingSeconds: 14,
    dossierSeconds: 12,
    newPhotoSeconds: 8,    // „NOWE ZDJĘCIE!” po wrzuceniu
    leaderSeconds: 5       // „NOWY LIDER” po zmianie na 1. miejscu
  }
};
