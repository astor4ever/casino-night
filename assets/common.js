// Wspólne funkcje: klient Supabase, adresy zdjęć, zmniejszanie obrazów.
(function () {
  const cfg = window.CASINO_CONFIG;
  const params = new URLSearchParams(location.search);
  const DEMO = params.has("demo");

  const sb = !DEMO && window.supabase
    ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
        realtime: { params: { eventsPerSecond: 5 } }
      })
    : null;

  const demoFiles = {};   // ?demo: ścieżka → blob: (pliki „wgrane” tylko w pamięci)

  function publicUrl(path) {
    if (!path) return null;
    if (/^(https?:|data:|blob:)/.test(path) || path.startsWith("./")) return path;
    if (DEMO) return demoFiles[path] || null;
    return sb.storage.from("party").getPublicUrl(path).data.publicUrl;
  }

  // Zmniejsza zdjęcie z aparatu do max. `maxSide` px i zwraca JPEG (Blob).
  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Nie udało się odczytać zdjęcia")); };
      img.src = url;
    });
  }
  async function resizeToJpeg(file, maxSide = 1600, quality = 0.85) {
    const img = await loadImage(file);
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    canvas.getContext("2d").drawImage(img, 0, 0, w, h);
    return await new Promise((res, rej) =>
      canvas.toBlob(b => (b ? res(b) : rej(new Error("Błąd konwersji"))), "image/jpeg", quality));
  }

  function uuid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
      (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16));
  }

  const FAMILIES = {
    pik:   { sym: "♠", name: "Pik",   color: "#f0e8d7" },
    kier:  { sym: "♥", name: "Kier",  color: "#cd1e2d" },
    trefl: { sym: "♣", name: "Trefl", color: "#f0e8d7" }
  };

  function fmt(n) { return new Intl.NumberFormat("pl-PL", { useGrouping: "always" }).format(n); }

  window.Casino = { cfg, sb, DEMO, params, publicUrl, resizeToJpeg, uuid, FAMILIES, fmt, demoFiles };
})();
