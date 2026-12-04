/* ==== HIER ANPASSEN ==== */
const EPIC_URL = "https://store.epicgames.com/p/a-cat-for-christmas-eve-f59e0a";   // Link zur Epic-Store-Seite; leer = "Coming soon"
const EMAIL = "support@fromshorestudios.com";
const DEAL_END = new Date("2026-12-14T08:00:00+01:00");   // Einfuehrungsangebot -20 %: der Hinweis verschwindet danach von selbst
/* ======================= */
const $ = (q, r = document) => [...r.querySelectorAll(q)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const L = (en, de) => document.documentElement.lang === "de" ? de : en;
const onLang = [];                       // was nach einem Sprachwechsel neu beschriftet werden muss

/* Sprache */
function setLang(l) {
  document.documentElement.lang = l;
  $("[data-en]").forEach(e => e.textContent = e.dataset[l]);
  $("[data-alt-en]").forEach(e => e.alt = e.getAttribute("data-alt-" + l));
  $("[data-aria-en]").forEach(e => e.setAttribute("aria-label", e.getAttribute("data-aria-" + l)));
  $("[data-setlang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.setlang === l));
  onLang.forEach(f => f());
}
let lang = navigator.language?.startsWith("de") ? "de" : "en";
try { lang = localStorage.getItem("lang") || lang; } catch (e) {}
$("[data-setlang]").forEach(b => b.onclick = () => {
  setLang(b.dataset.setlang);
  try { localStorage.setItem("lang", b.dataset.setlang); } catch (e) {}
});
setLang(lang);

$("[data-epic]").forEach(a => { if (EPIC_URL) { a.href = EPIC_URL; a.target = "_blank"; a.rel = "noopener"; } });
if (Date.now() < DEAL_END) $("[data-deal]").forEach(e => e.hidden = false);
/* Store-Link in der Taskleiste nur zeigen, wenn gerade kein grosser Store-Knopf im Bild ist (nie zwei auf einmal) */
const tray = document.querySelector(".taskbar .tray"), cards = $(".store");
if (tray && cards.length && "IntersectionObserver" in window) {
  const seen = new Set();
  const io = new IntersectionObserver(es => {
    es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target));
    tray.hidden = seen.size > 0 || scrollY < 200;
  });
  cards.forEach(c => io.observe(c));
  addEventListener("scroll", () => tray.hidden = seen.size > 0 || scrollY < 200, { passive: true });
  tray.hidden = true;
}
$("[data-mail]").forEach(a => { a.href = "mailto:" + EMAIL; a.textContent = EMAIL; });

/* Augen folgen dem Mauszeiger */
$(".eye").forEach(c => {
  const R = 14, n = 30; c.width = c.height = n;
  const g = c.getContext("2d");
  function draw(dx, dy) {
    g.clearRect(0, 0, n, n);
    const px = n / 2 + dx * R * .32, py = n / 2 + dy * R * .26;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const X = x + .5, Y = y + .5;
      if (((X - n / 2) / R) ** 2 + ((Y - n / 2) / (R * .86)) ** 2 > 1) continue;
      if (((X - px) / (R * .2)) ** 2 + ((Y - py) / (R * .62)) ** 2 <= 1) { g.fillStyle = "#0a080c"; g.fillRect(x, y, 1, 1); }
    }
    g.fillStyle = "#fffff0"; g.fillRect(Math.round(px - R * .4), Math.round(py - R * .45), 2, 2);
  }
  draw(0, -.3);
  addEventListener("pointermove", e => {
    const b = c.getBoundingClientRect(), vx = e.clientX - b.x - b.width / 2, vy = e.clientY - b.y - b.height / 2;
    const k = Math.max(Math.hypot(vx, vy), b.width * .5); draw(vx / k, vy / k);
  }, { passive: true });
});

/* Uhr in der Taskleiste (die Zeit des Besuchers, wie auf einem echten Desktop) */
const clock = document.getElementById("clock");
if (clock) {
  const show = () => {
    const d = new Date(), l = document.documentElement.lang === "de" ? "de-DE" : "en-GB";
    clock.innerHTML = `<span>${d.toLocaleTimeString(l, { hour: "2-digit", minute: "2-digit" })}</span><span>${d.toLocaleDateString(l, { day: "2-digit", month: "2-digit", year: "numeric" })}</span>`;
  };
  show(); setInterval(show, 20000); onLang.push(show);
}

/* Sprites */
const imgs = {};
for (const k in (window.CAT || {})) { imgs[k] = new Image(); imgs[k].src = "img/cat_" + k + ".png"; }
function frameAt(k, t) {
  const d = CAT[k].durations, total = d.reduce((a, b) => a + b); t = Math.max(0, t) % total;
  let i = 0; while (t >= d[i]) t -= d[i++]; return i;
}
function paint(c, k, t, flip) {
  const s = CAT[k], g = c.getContext("2d");
  if (c.width !== s.w || c.height !== s.h) { c.width = s.w; c.height = s.h; }
  g.clearRect(0, 0, s.w, s.h); g.save();
  if (flip) { g.translate(s.w, 0); g.scale(-1, 1); }
  if (imgs[k].complete) g.drawImage(imgs[k], frameAt(k, t) * s.w, 0, s.w, s.h, 0, 0, s.w, s.h);
  g.restore();
}

/* Tuerchen: 6 Vorschauen, der Rest bleibt verschlossen */
const cal = document.getElementById("cal"), shows = [];
if (cal) {
  const order = [7, 18, 2, 23, 11, 5, 14, 1, 20, 9, 16, 22, 3, 12, 24, 6, 19, 10, 21, 8, 15, 4, 13, 17];
  const peek = { 1: "idle_breathe", 4: "groom_paw", 6: "walk", 9: "curl_sleep", 13: "groom_face", 17: "run" };
  for (const n of order) {
    const b = document.createElement("button");
    b.className = "door"; b.type = "button"; b.setAttribute("aria-label", "" + n);
    b.innerHTML = `${peek[n] ? "<canvas></canvas>" : ""}<span class="leaf">${n}</span>`;
    if (peek[n]) {
      b.classList.add("peek");
      const c = b.firstChild; c.style.width = CAT[peek[n]].w / 44 * 100 + "%";
      shows.push([c, peek[n]]);
      b.onclick = () => b.classList.toggle("open");
      if (n === 6) b.classList.add("open");
    } else b.onclick = () => { b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); };
    cal.append(b);
  }
  /* im Dezember: das Tuerchen von heute hervorheben */
  const now = new Date(), today = document.getElementById("today");
  if (today && now.getMonth() === 11 && now.getDate() <= 24) {
    const n = now.getDate();
    today.hidden = false;
    today.innerHTML = `<span data-l="en">Today is December ${n}: door ${n} opens in the game.</span><span data-l="de" lang="de">Heute ist der ${n}. Dezember: Im Spiel öffnet sich Türchen ${n}.</span>`;
    $(".door", cal).filter(b => b.getAttribute("aria-label") === "" + n).forEach(b => b.classList.add("now"));
  }
}

/* Spielchen: Falter fangen (drei gewoehnliche; der Rest bleibt ein Geheimnis des Spiels) */
const T = window.TOYS || { yarn: [], fly: [] };
const sky = document.getElementById("sky"), album = document.getElementById("album"), flies = [];
if (sky && album && T.fly.length) {
  const SC = 5, slots = [], note = document.getElementById("album-say");
  let caught = 0;
  const say = () => note.textContent = caught < T.fly.length
    ? L(`${caught} of ${T.fly.length} caught here.`, `${caught} von ${T.fly.length} hier gefangen.`)
    : L("All three! Over 20 more are waiting in the game.", "Alle drei! Über 20 weitere warten im Spiel.");
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("div");
    s.className = "slot"; s.innerHTML = '<span class="q">?</span><span>???</span>';
    album.append(s); slots.push(s);
  }
  const frame = (c, o, k) => { const g = c.getContext("2d"); g.clearRect(0, 0, o.f.w, o.f.h); if (o.im.complete) g.drawImage(o.im, k * o.f.w, 0, o.f.w, o.f.h, 0, 0, o.f.w, o.f.h); };
  T.fly.forEach((f, i) => {
    const im = new Image(); im.src = "img/fly_" + f.key + ".png";
    const b = document.createElement("button"), c = document.createElement("canvas");
    b.type = "button"; b.className = "bf";
    c.width = f.w; c.height = f.h; c.style.width = f.w * SC + "px";
    b.append(c); sky.append(b);
    const o = { f, im, c, b, ph: i * 2.1, sp: .5 + i * .14, out: false };
    const place = t => {
      const W = sky.clientWidth - f.w * SC, H = sky.clientHeight - 64 - f.h * SC, tt = t / 1000 * o.sp + o.ph;
      b.style.transform = `translate(${Math.round(W * (.5 + .46 * Math.sin(tt * .9 + o.ph)))}px,${Math.round(12 + H * (.5 + .46 * Math.sin(tt * 1.7)))}px)`;
    };
    o.place = place; place(i * 900);
    im.onload = () => frame(c, o, 0);
    b.onclick = () => {
      if (o.out) return;
      o.out = true; b.style.opacity = 0; b.style.pointerEvents = "none";
      const s = slots[i], pic = document.createElement("canvas"), name = document.createElement("span");
      pic.width = f.w; pic.height = f.h; pic.style.width = f.w * 4 + "px"; frame(pic, o, 0);
      name.dataset.en = f.en; name.dataset.de = f.de; name.textContent = L(f.en, f.de);
      s.classList.add("got"); s.replaceChildren(pic, name);
      caught++; say();
    };
    flies.push(o);
  });
  onLang.push(() => { say(); flies.forEach(o => o.b.setAttribute("aria-label", L("Catch: " + o.f.en, "Fangen: " + o.f.de))); });
  onLang.at(-1)();
}

/* Spielchen: sechs Knaeuel anklicken, der Schal waechst Reihe fuer Reihe */
const knitRows = document.getElementById("rows"), basket = document.getElementById("basket");
if (knitRows && basket && T.yarn.length) {
  const NEED = 6, done = [], count = document.getElementById("knit-count"), note = document.getElementById("knit-say"), undo = document.getElementById("knit-undo");
  const upd = () => {
    count.textContent = done.length < NEED ? L(`Scarf: ${done.length} of ${NEED}`, `Schal: ${done.length} von ${NEED}`) : L("Scarf: finished!", "Schal: fertig!");
    note.textContent = done.length >= NEED ? L("In the game she puts it on right away.", "Im Spiel zieht sie ihn gleich an.") : "";
    $("button", basket).forEach(b => { b.disabled = done.length >= NEED; b.title = L(b.dataset.nameEn, b.dataset.nameDe); b.setAttribute("aria-label", b.title); });
    undo.disabled = !done.length;
  };
  T.yarn.forEach(y => {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.nameEn = y.en; b.dataset.nameDe = y.de;
    b.innerHTML = `<img src="img/yarn_${y.key}.png" alt="" width="16" height="16">`;
    b.onclick = () => {
      if (done.length >= NEED) return;
      const im = new Image(); im.src = `img/knit_${y.key}.png`; im.alt = ""; im.width = y.w; im.height = y.h;
      knitRows.append(im); done.push(im); upd();
    };
    basket.append(b);
  });
  undo.onclick = () => { const im = done.pop(); if (im) im.remove(); upd(); };
  onLang.push(upd); upd();
}

/* Katze auf der Leiste */
const pet = document.getElementById("pet"), Z = 3;
let x = 40, dir = 1, mode = "walk", until = 0, start = 0, last = 0;
function pick(t, m) {
  mode = m || ["walk", "walk", "idle_breathe", "groom_paw", "curl_sleep"][Math.random() * 5 | 0];
  if (mode === "walk" && Math.random() < .4) dir = -dir;
  start = t; until = t + (mode === "run" ? 2200 : 5000 + Math.random() * 4000);
}
function tick(t) {
  if (t - last > 33) {
    const dt = Math.min(t - last, 100); last = t;
    if (pet) {
      if (t > until) pick(t, until ? null : "walk");
      const v = mode === "walk" ? 22 : mode === "run" ? 72 : 0, max = innerWidth - CAT[mode].w * Z;
      x += dir * v * Z * dt / 1000;
      if (x < 0) { x = 0; dir = 1; }
      if (x > max) { x = Math.max(0, max); dir = -1; }
      paint(pet, mode, t - start, dir < 0);
      pet.style.width = CAT[mode].w * Z + "px";
      pet.parentNode.style.transform = `translateX(${Math.round(x / Z) * Z}px)`;
    }
    shows.forEach(([c, k]) => paint(c, k, t));
    flies.forEach(o => {
      if (o.out) return;
      o.place(t);
      const g = o.c.getContext("2d"), k = Math.floor(t / o.f.ms) % o.f.frames;
      g.clearRect(0, 0, o.f.w, o.f.h);
      if (o.im.complete) g.drawImage(o.im, k * o.f.w, 0, o.f.w, o.f.h, 0, 0, o.f.w, o.f.h);
    });
  }
  requestAnimationFrame(tick);
}
if (window.CAT) {
  if (calm) {
    addEventListener("load", () => {
      if (pet) { paint(pet, "idle_breathe", 0); pet.style.width = CAT.idle_breathe.w * Z + "px"; }
      shows.forEach(([c, k]) => paint(c, k, 0));
    });
  } else {
    requestAnimationFrame(tick);
    if (pet) pet.parentNode.onclick = () => pick(performance.now(), "run");
  }
}

/* Kontaktformular: baut eine E-Mail fuer das Mailprogramm, sendet selbst nichts */
const form = document.getElementById("contact");
if (form) {
  const val = id => document.getElementById(id).value.trim();
  const tr = (en, de) => document.documentElement.lang === "de" ? de : en;
  const topics = { bug: ["Bug report", "Fehlermeldung"], question: ["Question", "Frage"], press: ["Press", "Presse"], other: ["Message", "Nachricht"] };
  const build = () => {
    const subject = "A Cat for Christmas Eve: " + tr(...topics[val("c-topic")]);
    const body = val("c-msg") + (val("c-win") ? "\n\nWindows: " + val("c-win") : "");
    return { subject, body };
  };
  const say = t => document.getElementById("c-state").textContent = t;
  form.onsubmit = e => {
    e.preventDefault();
    const m = build();
    if (!m.body.trim() || !val("c-msg")) return say(tr("Please write a message first.", "Schreib bitte erst eine Nachricht."));
    const url = "mailto:" + EMAIL + "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(m.body.replace(/\n/g, "\r\n"));
    form.dataset.url = url;
    location.href = url;
    say(tr("If no email app opens, copy the message and send it to ", "Falls sich kein E-Mail-Programm öffnet: Nachricht kopieren und senden an ") + EMAIL);
  };
  document.getElementById("c-copy").onclick = async () => {
    const m = build();
    if (!val("c-msg")) return say(tr("Please write a message first.", "Schreib bitte erst eine Nachricht."));
    try {
      await navigator.clipboard.writeText(EMAIL + "\n" + m.subject + "\n\n" + m.body);
      say(tr("Copied. Send it to ", "Kopiert. Sende es an ") + EMAIL);
    } catch (err) { say(tr("Copying is blocked. Please write to ", "Kopieren ist blockiert. Schreib bitte an ") + EMAIL); }
  };
}
