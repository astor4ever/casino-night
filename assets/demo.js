// Dane testowe dla trybu ?demo – wszystko rysowane na canvasie, bez Supabase i bez zdjęć gości.
(function () {
  if (!window.Casino || !window.Casino.DEMO) return;   // na imprezie nic tu się nie wykonuje
  const PALETTES = [
    ["#3a1014", "#cd1e2d", "#f3c56b"], ["#0d2a22", "#1f7a55", "#ffe09a"], ["#1b1430", "#6a3fa0", "#f7a8c4"],
    ["#10202f", "#2c6b94", "#ffd27a"], ["#2b1a08", "#b0702a", "#fff0c4"]
  ];
  const SUITS = ["♠", "♥", "♣", "♦"];
  const rnd = (a, b) => a + Math.random() * (b - a);

  function canvas(w, h) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    return [c, c.getContext("2d")];
  }
  function person(x, cx, cy, s, body, skin) {
    x.fillStyle = body; x.beginPath(); x.ellipse(cx, cy + s * 2.1, s * 1.45, s * 1.1, 0, Math.PI, 0); x.fill();
    x.fillRect(cx - s * 1.45, cy + s * 2.08, s * 2.9, s * 8);
    x.fillStyle = skin; x.beginPath(); x.ellipse(cx, cy, s * .72, s * .9, 0, 0, 7); x.fill();
    x.fillStyle = "rgba(20,12,8,.9)"; x.beginPath(); x.ellipse(cx, cy - s * .42, s * .8, s * .62, 0, Math.PI, 0); x.fill();
    x.strokeStyle = "rgba(30,15,10,.8)"; x.lineWidth = s * .08; x.beginPath(); x.arc(cx, cy + s * .25, s * .3, .3, Math.PI - .3); x.stroke();
  }
  function photo(i) {
    const size = [[1600, 1200], [1200, 1600], [1600, 900], [1600, 1067]][i % 4];
    const w = size[0], h = size[1], p = PALETTES[i % PALETTES.length];
    const [c, x] = canvas(w, h);
    const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    for (let n = 0; n < 45; n++) {
      x.globalAlpha = rnd(.08, .35); x.fillStyle = p[2];
      x.beginPath(); x.arc(rnd(0, w), rnd(0, h * .75), rnd(8, 60), 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    const count = 2 + (i % 3), s = Math.min(w / (count * 3.4), h / 6);
    for (let n = 0; n < count; n++) {
      person(x, w * (n + 1) / (count + 1), h * .42 + rnd(-s * .3, s * .3), s,
        ["#12100e", "#7c1620", "#e9dfc9", "#22384a"][(n + i) % 4], ["#e8b991", "#c98f68", "#f0cba8"][(n + i) % 3]);
    }
    x.fillStyle = "rgba(255,255,255,.75)"; x.font = `700 ${Math.round(h / 22)}px Georgia`;
    x.fillText(`DEMO ${i + 1} ${SUITS[i % 4]}`, 60, h / 9);
    return c.toDataURL("image/jpeg", .8);
  }
  function face(i, w, h, sepia) {
    const p = PALETTES[i % PALETTES.length], [c, x] = canvas(w, h);
    const g = x.createRadialGradient(w / 2, h / 3, 10, w / 2, h / 2, h * .8);
    g.addColorStop(0, sepia ? "#a98b5c" : p[1]); g.addColorStop(1, sepia ? "#2c2013" : p[0]);
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    person(x, w / 2, h * .42, w / 5, sepia ? "#1c150d" : "#12100e", sepia ? "#d8bd92" : "#e8b991");
    return c.toDataURL("image/jpeg", .85);
  }

  const CAPTIONS = ["Grzegorz właśnie przegrał wszystko", "All in na parze dwójek!", null, "Królowa kier rozdaje karty",
    "Krupier patrzy podejrzliwie…", "Ekipa przy ruletce", null,
    "Zażółć gęślą jaźń – test bardzo długiego podpisu pod zdjęciem, który musi się zmieścić na złotej belce w całości, serio",
    "Toast za solenizanta!", "Poker face: poziom mistrz"];
  const AUTHORS = ["Michał", "Ola", null, "Kasia", "Tomek", "Zuzanna"];
  let n = 0;
  function makePhoto() {
    const i = n++;
    return {
      id: "demo-" + i, path: photo(i), caption: CAPTIONS[i % CAPTIONS.length], author: AUTHORS[i % AUTHORS.length],
      pinned: i === 2, created_at: new Date(Date.now() - (i < 14 ? (14 - i) * 60000 : 0)).toISOString()
    };
  }
  const NAMES = ["Wiktoria", "Grzegorz", "Ola", "Michał", "Kasia", "Tomek", "Zuzanna", "Bartłomiej", "Ania", "Piotrek", "Magda", "Krzysztof", "Ewa", "Łukasz"];
  const FAM = ["pik", "kier", "trefl", null];

  const data = {
    settings: [{ id: 1, upload_key: "demo12345678", upload_enabled: true }],
    photos: Array.from({ length: 14 }, makePhoto),
    players: NAMES.map((name, i) => ({
      id: "p" + i, name, balance: 12500 - i * 900 + (i % 3) * 100, family: FAM[i % 4],
      avatar_path: i % 4 === 3 ? null : face(i, 256, 256), created_at: new Date().toISOString()
    })),
    dossiers: [
      { id: "d1", name: "Grzegorz „Blef” K.", title: "Poszukiwany za: blef na parze dwójek", image_path: face(0, 900, 1200, true),
        body: "Pseudonim: Pokerowa Twarz\nOstatnio widziany: przy barze, godz. 23:47\nZnaki szczególne: mruga przy dobrej karcie\nWspólnicy: Królowa Kier\nDług wobec Banku: 4 500 💵\nNagroda: darmowy shot" },
      { id: "d2", name: "Wiktoria W.", title: "Poszukiwana za: rozbicie banku w ruletkę", image_path: face(3, 900, 1200, true),
        body: "Pseudonim: Czerwone 21\nMetoda: zawsze stawia wszystko\nStatus: uzbrojona w szczęście" }
    ]
  };

  /* Minimalny klient o API supabase-js – strony w ?demo działają tym samym kodem co naprawdę. */
  const handlers = [], copy = x => JSON.parse(JSON.stringify(x));
  let ids = 0;
  const emit = (table, eventType, row) => setTimeout(() => handlers.forEach(([f, fn]) => {
    if (f.table !== table || (f.event !== "*" && f.event !== eventType)) return;
    fn({ eventType, new: eventType === "DELETE" ? {} : copy(row), old: { id: row.id } });
  }), 30);
  function insert(table, row) {
    const r = Object.assign({ id: "n" + ++ids, pinned: false, balance: 0, created_at: new Date().toISOString() }, row);
    data[table].push(r); emit(table, "INSERT", r); return r;
  }
  function from(table) {
    const eq = []; let op = "select", row, order;
    const q = {
      select: () => q, limit: () => q,
      order: (c, o) => { order = [c, o && o.ascending === false ? -1 : 1]; return q; },
      eq: (c, v) => { eq.push([c, v]); return q; },
      insert: r => { op = "insert"; row = r; return q; },
      update: r => { op = "update"; row = r; return q; },
      delete: () => { op = "delete"; return q; },
      then: (ok, err) => Promise.resolve().then(() => {
        if (op === "insert") return { data: [copy(insert(table, row))], error: null };
        const hit = data[table].filter(r => eq.every(([c, v]) => r[c] === v));
        if (op === "update") hit.forEach(r => { Object.assign(r, row); emit(table, "UPDATE", r); });
        if (op === "delete") { data[table] = data[table].filter(r => hit.indexOf(r) < 0); hit.forEach(r => emit(table, "DELETE", r)); }
        if (order) hit.sort((a, b) => (a[order[0]] < b[order[0]] ? -1 : 1) * order[1]);
        return { data: copy(hit), error: null };
      }).then(ok, err)
    };
    return q;
  }
  async function rpc(name, a) {
    const p = data.players.find(x => x.id === a.pid);
    if (!p) return { data: null, error: null };
    p.balance = name === "set_balance" ? a.value : p.balance + a.delta;
    emit("players", "UPDATE", p);
    return { data: p.balance, error: null };
  }
  const bucket = {
    upload: async (path, blob) => { window.Casino.demoFiles[path] = URL.createObjectURL(blob); return { data: {}, error: null }; },
    remove: async () => ({ data: [], error: null })
  };
  let onAuth = () => {};
  const sb = window.Casino.sb = {
    from, rpc, storage: { from: () => bucket }, removeChannel() {},
    channel() {
      const ch = { on: (type, f, fn) => { handlers.push([f, fn]); return ch; }, subscribe: cb => { if (cb) setTimeout(() => cb("SUBSCRIBED"), 50); return ch; } };
      return ch;
    },
    auth: {
      getSession: async () => ({ data: { session: {} } }), onAuthStateChange: fn => { onAuth = fn; },
      signInWithPassword: async () => ({ error: null }), signOut: async () => { onAuth("SIGNED_OUT"); return {}; }
    }
  };

  window.CasinoDemo = {
    sb, makePhoto,
    simulate(withPhotos) {             // symulacja imprezy na TV: zmiany sald, co jakiś czas nowy lider i nowe zdjęcie
      let tick = 0;
      setInterval(() => {
        const top = data.players.slice().sort((a, b) => b.balance - a.balance);
        if (++tick % 5 === 0) return rpc("add_balance", { pid: top[1].id, delta: top[0].balance - top[1].balance + 300 });
        const p = top[1 + Math.floor(Math.random() * 8)] || top[0];
        rpc("add_balance", { pid: p.id, delta: [-500, -300, 100, 500, 700][Math.floor(Math.random() * 5)] });
      }, 7000);
      if (withPhotos) setInterval(() => insert("photos", makePhoto()), 45000);
    }
  };
})();
