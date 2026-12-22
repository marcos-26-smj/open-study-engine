"use strict";
// ---------- Estado salvo no navegador / State kept in the browser ----------
const KEY = "open-study-engine-v2";
const DEFAULTS = () => ({
  settings: { theme: "auto", size: "1", font: "system", lang: (navigator.language || "pt").toLowerCase().startsWith("pt") ? "pt" : "en", sound: false, score: false, shuffle: false, numbers: true, amount: 5, deck: "" },
  cards: {}, stats: { total: 0, right: 0 }, thoughts: [], decks: [], session: null
});
let storageOk = true;
function merge(raw) {
  const d = DEFAULTS();
  return { ...d, ...raw, settings: { ...d.settings, ...(raw.settings || {}) }, stats: { ...d.stats, ...(raw.stats || {}) } };
}
function load() {
  try { return merge(JSON.parse(localStorage.getItem(KEY)) || {}); }
  catch { return DEFAULTS(); }
}
let S = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); storageOk = true; }
  catch { storageOk = false; }
}
const t = (k, v = {}) => (TEXTS[S.settings.lang][k] || k).replace(/\{(\w)\}/g, (_, x) => v[x]);

// ---------- Interface ----------
const main = document.getElementById("main");
const notice = document.getElementById("notice");
// textContent em tudo: arquivos importados nunca viram HTML / imported files never become HTML
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className = v;
    else if (k in el && k !== "list") el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
  return el;
}
const btn = (label, onclick, cls = "") => h("button", { type: "button", class: cls, onclick }, label);
function say(text) { notice.textContent = text; notice.hidden = !text; }
function show(...kids) {
  main.replaceChildren(...kids.flat().filter(Boolean));
  const title = main.querySelector("h1");
  if (title) { title.tabIndex = -1; title.focus({ preventScroll: true }); }
  window.scrollTo(0, 0);
}
function confirmBox(host, text, onYes) {
  const box = h("div", { class: "confirm", role: "group", "aria-label": text }, h("p", {}, text),
    h("div", { class: "row" }, btn(t("no"), () => box.remove(), "main-btn"), btn(t("yes"), onYes, "danger")));
  host.querySelector(".confirm")?.remove();
  host.append(box);
  box.querySelector("button").focus();
}
function choices(name, legend, options, value, onpick) {
  return h("fieldset", {}, h("legend", {}, legend), h("div", { class: "choices" }, options.map(([v, label]) =>
    h("label", {}, h("input", { type: "radio", name, checked: String(v) === String(value), onchange: () => onpick(v) }), h("span", {}, label)))));
}
function applyLook() {
  const r = document.documentElement;
  const s = S.settings;
  r.lang = s.lang === "pt" ? "pt-BR" : "en";
  r.dataset.theme = s.theme; r.dataset.size = s.size; r.dataset.font = s.font;
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
}

// ---------- Questões / Questions ----------
const BUILTIN = [
  { id: "lgpd", lang: "pt", name: "LGPD: conceitos e bases legais", file: "data/lgpd.json" },
  { id: "sample", lang: "en", name: "Study techniques (sample)", file: "data/sample-quiz.json" }
];
let decks = [];
function hash(text) { let x = 5381; for (const c of text) x = ((x * 33) ^ c.codePointAt(0)) >>> 0; return x.toString(36); }
const withIds = (id, qs) => qs.map((q) => ({ ...q, id: `${id}:${hash(q.question + "|" + q.options.join("|"))}` }));
function checkQuestions(list) {
  if (!Array.isArray(list) || !list.length) throw new Error(t("errEmpty"));
  return list.map((q, i) => {
    const options = Array.isArray(q?.options) ? q.options.map((o) => String(o).trim()).filter(Boolean) : [];
    const answer = Number(q?.answer);
    if (!q || !String(q.question || "").trim() || options.length < 2 || options.length !== q.options.length || q.answer === "" || q.answer === null || !Number.isInteger(answer) || answer < 0 || answer >= options.length) throw new Error(t("errQ", { n: i + 1 }));
    return { question: String(q.question).trim(), options, answer, explanation: String(q.explanation || "").trim() };
  });
}
async function loadDecks() {
  const own = S.decks.map((d) => ({ ...d, own: true, questions: withIds(d.id, d.questions) }));
  const built = await Promise.all(BUILTIN.map(async (d) => {
    try {
      const r = await fetch(d.file);
      if (!r.ok) throw 0;
      return { ...d, questions: withIds(d.id, checkQuestions(await r.json())) };
    } catch { return null; }
  }));
  decks = [...built.filter(Boolean), ...own];
}
const allQuestions = () => new Map(decks.flatMap((d) => d.questions.map((q) => [q.id, q])));
function currentDeck() {
  return decks.find((d) => d.id === S.settings.deck) || decks.find((d) => d.lang === S.settings.lang) || decks[0];
}
function split(deck) {
  const today = Scheduler.dayNumber();
  return {
    due: deck.questions.filter((q) => S.cards[q.id] && S.cards[q.id].due <= today).sort((a, b) => S.cards[a.id].due - S.cards[b.id].due),
    fresh: deck.questions.filter((q) => !S.cards[q.id])
  };
}

// ---------- Início / Home ----------
function viewHome() {
  const deck = currentDeck();
  const out = [h("h1", {}, t("homeTitle"))];
  if (!storageOk) out.push(h("p", { class: "help" }, t("noStore")));
  if (S.session && !S.session.ids.every((id) => allQuestions().has(id))) { S.session = null; save(); }
  if (S.session) {
    out.push(h("section", { class: "panel" },
      h("p", {}, t("resumeInfo", { a: S.session.at + 1, b: S.session.ids.length })),
      h("div", { class: "row" }, btn(t("resume"), viewQuestion, "main-btn big"), btn(t("discard"), () => { S.session = null; save(); viewHome(); }))));
  } else if (!deck) {
    out.push(h("p", {}, t("loadErr")));
  } else {
    const { due, fresh } = split(deck);
    const ready = [...due, ...fresh];
    const n = Math.min(S.settings.amount, ready.length || deck.questions.length);
    const select = h("select", { id: "deck", onchange: (e) => { S.settings.deck = e.target.value; save(); viewHome(); document.getElementById("deck").focus(); } },
      decks.map((d) => h("option", { value: d.id, selected: d.id === deck.id }, d.name)));
    out.push(h("section", { class: "panel" },
      h("label", { class: "field", htmlFor: "deck" }, t("deck")), select,
      h("p", { class: "help" }, ready.length ? t("dueInfo", { d: due.length, n: fresh.length }) : t("nothing")),
      choices("amount", t("howMany"), [[1, "1"], [5, "5"], [10, "10"], [20, "20"]], S.settings.amount, (v) => {
        S.settings.amount = v; save(); viewHome(); document.querySelector("input[name=amount]:checked").focus();
      }),
      h("h2", {}, t("next")),
      h("ol", { class: "plan" }, h("li", {}, n === 1 ? t("plan1one") : t("plan1", { n })), h("li", {}, t("plan2")), h("li", {}, t("plan3")), h("li", {}, t("plan4"))),
      btn(ready.length ? t("start") : t("practice"), () => startSession((ready.length ? ready : deck.questions).slice(0, n).map((q) => q.id), !ready.length), "main-btn big")));
  }
  if (S.thoughts.length) {
    out.push(h("section", {}, h("h2", {}, t("parked")), h("ul", { class: "list" }, S.thoughts.map((x, i) =>
      h("li", {}, h("span", {}, x), btn(t("remove"), () => { S.thoughts.splice(i, 1); save(); viewHome(); }))))));
  }
  const { total, right } = S.stats;
  out.push(h("section", {}, h("h2", {}, t("progress")), h("p", {}, total ? t("progText", { b: total, p: Math.round((right / total) * 100) }) : t("progNone"))));
  show(out);
}

// ---------- Sessão / Session ----------
function startSession(ids, extra) {
  const order = {};
  if (S.settings.shuffle) {
    const map = allQuestions();
    ids.forEach((id) => {
      const o = map.get(id).options.map((_, i) => i);
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      order[id] = o;
    });
  }
  S.session = { ids, at: 0, right: 0, missed: [], extra, order, picked: null };
  save();
  viewQuestion();
}
function grade(id, value) {
  if (!S.session.extra) S.cards[id] = Scheduler.next(S.session.before, value);
}
function viewQuestion() {
  view = "study"; setNav();
  const s = S.session;
  const id = s.ids[s.at];
  const q = allQuestions().get(id);
  const order = s.order[id] || q.options.map((_, i) => i);
  const last = s.at === s.ids.length - 1;
  const feedback = h("div", { class: "feedback", role: "status", "aria-live": "polite" });
  const actions = h("div", { class: "row" });
  const buttons = order.map((real, pos) => h("button", { type: "button", class: "option", onclick: () => pick(real) },
    h("span", { class: "num", "aria-hidden": "true" }, String(pos + 1)), h("span", {}, q.options[real])));

  function reveal(focus) {
    const ok = s.picked === q.answer;
    buttons.forEach((b, i) => {
      b.disabled = true;
      if (order[i] === q.answer) { b.classList.add("ok"); b.append(h("span", { class: "mark" }, "✓")); }
      else if (order[i] === s.picked) { b.classList.add("miss"); b.append(h("span", { class: "mark" }, "–")); }
    });
    feedback.replaceChildren(h("p", {}, h("strong", {}, ok ? t("right") : t("wrong", { x: q.options[q.answer] }))), ...(q.explanation ? [h("p", {}, q.explanation)] : []));
    const next = btn(last ? t("finish") : t("go"), advance, "main-btn");
    next.id = "next";
    const guess = ok && !s.extra && !s.guessed && btn(t("guess"), () => {
      s.guessed = true; grade(id, 3); save(); guess.remove(); feedback.append(h("p", {}, t("guessDone"))); next.focus();
    });
    actions.replaceChildren(...[next, guess].filter(Boolean));
    if (focus) next.focus({ preventScroll: true });
    actions.scrollIntoView({ block: "nearest" });
  }
  function pick(real) {
    if (s.picked !== null) return;
    s.picked = real; s.guessed = false; s.before = S.cards[id] || null;
    const ok = real === q.answer;
    S.stats.total++;
    if (ok) { s.right++; S.stats.right++; } else s.missed.push(id);
    grade(id, ok ? 4 : 2);
    save(); reveal(true);
  }
  function advance() {
    s.picked = null; s.before = null;
    if (last) { S.session = null; save(); viewDone(s); }
    else { s.at++; save(); viewQuestion(); }
  }
  show(
    h("div", { class: "study-top" },
      h("p", {}, t("qOf", { a: s.at + 1, b: s.ids.length }) + (S.settings.score ? ` · ${s.right} ✓` : "")),
      btn(t("pause"), viewPause)),
    h("progress", { max: s.ids.length, value: s.at + 1, "aria-label": t("qOf", { a: s.at + 1, b: s.ids.length }) }),
    h("h1", { class: "question" }, q.question),
    h("div", { class: "options" }, buttons), feedback, actions, parkBox(),
    h("p", { class: "help keys" }, t("keys")));
  if (s.picked !== null) reveal(false);
}
function parkBox() {
  const input = h("input", { type: "text", id: "thought", maxLength: 300, autocomplete: "off" });
  const done = h("p", { role: "status" });
  return h("details", { class: "park" }, h("summary", {}, t("park")),
    h("form", { onsubmit: (e) => {
      e.preventDefault();
      if (!input.value.trim()) return;
      S.thoughts.push(input.value.trim()); save(); input.value = ""; done.textContent = t("parkedOk");
    } }, h("label", { htmlFor: "thought" }, t("parkHelp")), h("div", { class: "row" }, input, h("button", {}, t("parkSave"))), done));
}
function viewPause() {
  view = "pause";
  const wasRunning = timer.running;
  if (wasRunning) pauseTimer();
  show(h("section", { class: "rest" }, h("h1", {}, t("pauseTitle")), h("p", {}, t("pauseText")),
    h("div", { class: "row" }, btn(t("back"), () => { if (wasRunning) startTimer(); viewQuestion(); }, "main-btn big"), btn(t("leave"), () => go("home")))));
}
function viewDone(s) {
  view = "done"; setNav();
  show(h("h1", {}, t("doneTitle")),
    h("p", {}, s.ids.length === 1 ? t("doneOne", { a: s.right }) : t("doneText", { a: s.right, b: s.ids.length })),
    h("p", {}, s.extra ? t("drillNext") : t("doneNext")),
    h("div", { class: "row" }, s.missed.length > 0 && btn(t("review", { n: s.missed.length }), () => startSession(s.missed, true), "main-btn"), btn(t("home"), () => go("home"))));
}

// ---------- Foco / Focus timer ----------
const timer = { total: 1500, left: 1500, running: false, end: 0, tick: null };
let audio = null;
function chime() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), now = audio.currentTime;
    o.type = "sine"; o.frequency.value = 392;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.08, now + 0.4); g.gain.linearRampToValueAtTime(0, now + 1.8);
    o.connect(g).connect(audio.destination); o.start(now); o.stop(now + 1.9);
  } catch { /* o aviso escrito basta / the written notice is enough */ }
}
function startTimer() {
  if (timer.running) return;
  if (timer.left <= 0) timer.left = timer.total;
  if (S.settings.sound) try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* */ }
  timer.running = true; timer.end = Date.now() + timer.left * 1000;
  timer.tick = setInterval(updateTimer, 500); say("");
}
function pauseTimer() {
  if (!timer.running) return;
  timer.left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
  timer.running = false; clearInterval(timer.tick);
}
function setTimer(minutes) { pauseTimer(); timer.total = timer.left = minutes * 60; say(""); viewFocus(); }
function updateTimer() {
  // usa o relógio, então não atrasa com a aba em segundo plano / clock-based, so background tabs stay accurate
  timer.left = Math.max(0, Math.ceil((timer.end - Date.now()) / 1000));
  if (timer.left === 0) {
    timer.running = false; clearInterval(timer.tick);
    say(t("tDone")); if (S.settings.sound) chime();
    if (view === "focus") viewFocus();
  }
  paintTimer();
}
function paintTimer() {
  const el = document.getElementById("clock");
  if (!el) return;
  el.textContent = S.settings.numbers ? `${String(Math.floor(timer.left / 60)).padStart(2, "0")}:${String(timer.left % 60).padStart(2, "0")}` : "";
  el.hidden = !S.settings.numbers;
  document.getElementById("bar").value = timer.left;
}
function viewFocus() {
  const minutes = h("input", { type: "number", id: "minutes", min: 1, max: 180, inputMode: "numeric" });
  const presets = [10, 25, 50, 75];
  show(h("h1", {}, t("focusTitle")), h("p", { class: "help" }, t("focusHelp")),
    h("section", { class: "panel clock-panel" },
      h("p", { id: "clock", role: "timer", "aria-label": t("tLeft") }),
      h("progress", { id: "bar", max: timer.total, value: timer.left, "aria-label": t("tLeft") }),
      h("div", { class: "row center" },
        btn(timer.running ? t("tPause") : timer.left < timer.total && timer.left > 0 ? t("tGo") : t("tStart"), () => { timer.running ? pauseTimer() : startTimer(); viewFocus(); }, "main-btn big"),
        btn(t("tReset"), () => setTimer(timer.total / 60)),
        btn(S.settings.numbers ? t("tHide") : t("tShow"), () => { S.settings.numbers = !S.settings.numbers; save(); viewFocus(); }))),
    h("div", { class: "row" }, presets.map((m) => h("button", { type: "button", "aria-pressed": String(timer.total === m * 60), onclick: () => setTimer(m) }, `${m} ${t("min")}`))),
    h("form", { onsubmit: (e) => { e.preventDefault(); const m = Math.round(Number(minutes.value)); if (m >= 1 && m <= 180) setTimer(m); } },
      h("label", { class: "field", htmlFor: "minutes" }, t("other")), h("div", { class: "row" }, minutes, h("button", {}, t("apply")))));
  paintTimer();
}

// ---------- Conjuntos / Decks ----------
function parseCSV(text) {
  const first = text.split(/\r?\n/, 1)[0];
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ";" : ",";
  const rows = []; let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') quoted = false; else cell += c; }
    else if (c === '"') quoted = true;
    else if (c === sep) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  // question, option1..optionN, answer (1..N), explanation
  return rows.slice(1).filter((r) => r.some((x) => x.trim())).map((r) => {
    const width = rows[0].length;
    while (r.length < width) r.push("");
    const options = r.slice(1, width - 2);
    while (options.length && !options[options.length - 1].trim()) options.pop();
    return { question: r[0], options, answer: Number(r[width - 2]) - 1, explanation: r[width - 1] };
  });
}
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  h("a", { href: url, download: name }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const TEMPLATE = [{ question: "Pergunta / Question", options: ["A", "B", "C", "D"], answer: 0, explanation: "answer: 0 = A, 1 = B, 2 = C, 3 = D" }];
function filePicker(label, accept, onfile) {
  return h("label", { class: "file" }, h("span", {}, label), h("input", { type: "file", accept, onchange: async (e) => { const f = e.target.files[0]; e.target.value = ""; if (f) onfile(f, await f.text()); } }));
}
async function importDeck(file, raw) {
  const text = raw.replace(/^\uFEFF/, "");
  try {
    let data;
    if (/\.csv$/i.test(file.name)) data = parseCSV(text);
    else { try { data = JSON.parse(text); } catch { throw new Error(t("errFormat")); } if (data && Array.isArray(data.questions)) data = data.questions; }
    const questions = checkQuestions(data);
    const name = file.name.replace(/\.\w+$/, "");
    const id = "own-" + Date.now().toString(36);
    S.decks.push({ id, name, questions }); S.settings.deck = id; save();
    await loadDecks(); viewDecks();
    say(storageOk ? t("imported", { n: questions.length, x: name }) : t("noStore"));
  } catch (e) { say(t("badFile", { x: e.message })); }
}
function viewDecks() {
  show(h("h1", {}, t("decksTitle")),
    decks.length ? h("ul", { class: "list" }, decks.map((d) => {
      const li = h("li", {}, h("span", {}, h("strong", {}, d.name), h("br"), t("count", { n: d.questions.length })));
      if (d.own) li.append(btn(t("remove"), () => confirmBox(li, t("confirmDel", { x: d.name }), async () => {
        S.decks = S.decks.filter((x) => x.id !== d.id);
        Object.keys(S.cards).filter((k) => k.startsWith(d.id + ":")).forEach((k) => delete S.cards[k]);
        if (S.session?.ids.some((x) => x.startsWith(d.id + ":"))) S.session = null;
        save(); await loadDecks(); viewDecks();
      })));
      return li;
    })) : h("p", {}, t("loadErr")),
    h("section", { class: "panel" }, h("h2", {}, t("importTitle")), h("p", { class: "help" }, t("importHelp")),
      h("div", { class: "row" }, filePicker(t("choose"), ".json,.csv", importDeck),
        btn(t("tplJson"), () => download("modelo.json", JSON.stringify(TEMPLATE, null, 2), "application/json")),
        btn(t("tplCsv"), () => download("modelo.csv", "\uFEFFquestion,option1,option2,option3,option4,answer,explanation\nPergunta / Question,A,B,C,D,1,\"answer: 1 = A, 2 = B, 3 = C, 4 = D\"\n", "text/csv")))));
}

// ---------- Ajustes / Settings ----------
function viewSettings() {
  const set = (k, redraw) => (v) => { S.settings[k] = v; save(); applyLook(); if (redraw) { viewSettings(); setNav(); } };
  const onOff = [[true, t("on")], [false, t("off")]];
  const s = S.settings;
  const dataBox = h("section", { class: "panel" }, h("h2", {}, t("data")), h("p", { class: "help" }, t("dataHelp")),
    h("div", { class: "row" },
      btn(t("exp"), () => download("open-study-engine.json", JSON.stringify({ app: KEY, state: S }, null, 2), "application/json")),
      filePicker(t("imp"), ".json", async (_, text) => {
        try {
          const d = JSON.parse(text);
          if (d.app !== KEY || !d.state) throw 0;
          const next = merge(d.state);
          next.decks = next.decks.map((x) => ({ id: String(x.id), name: String(x.name), questions: checkQuestions(x.questions) }));
          if (!Array.isArray(next.thoughts) || !next.cards) throw 0;
          next.session = null; S = next; save(); applyLook(); await loadDecks(); viewSettings(); say(t("restored"));
        } catch { say(t("badBackup")); }
      }),
      btn(t("wipe"), () => confirmBox(dataBox, t("confirmWipe"), async () => {
        const keep = S.settings; S = DEFAULTS(); S.settings = { ...keep, deck: "" }; save(); await loadDecks(); viewSettings(); say(t("wiped"));
      }))));
  show(h("h1", {}, t("setTitle")), h("p", { class: "help" }, t("setHelp")),
    choices("theme", t("theme"), [["auto", t("auto")], ["light", t("light")], ["soft", t("soft")], ["dark", t("dark")]], s.theme, set("theme")),
    choices("size", t("size"), [["1", t("s1")], ["2", t("s2")], ["3", t("s3")]], s.size, set("size")),
    choices("font", t("font"), [["system", t("fSys")], ["read", t("fRead")]], s.font, set("font")),
    choices("lang", t("lang"), [["pt", "Português"], ["en", "English"]], s.lang, (v) => { set("lang", true)(v); document.querySelector("input[name=lang]:checked").focus(); }),
    choices("score", t("score"), onOff, s.score, set("score")),
    choices("shuffle", t("shuffle"), onOff, s.shuffle, set("shuffle")),
    choices("sound", t("sound"), onOff, s.sound, set("sound")), btn(t("soundTest"), chime), dataBox);
}

// ---------- Navegação / Navigation ----------
let view = "home";
const VIEWS = { home: viewHome, focus: viewFocus, decks: viewDecks, settings: viewSettings };
function setNav() {
  document.querySelectorAll("#nav button").forEach((b) => {
    if (b.dataset.view === view) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current");
  });
}
function go(v) { view = v; say(timer.running && v !== "focus" ? t("running", { m: Math.ceil(timer.left / 60) }) : ""); setNav(); VIEWS[v](); }
document.getElementById("nav").addEventListener("click", (e) => { const v = e.target.dataset.view; if (v) go(v); });
document.addEventListener("keydown", (e) => {
  if (view !== "study" || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (/^[1-9]$/.test(e.key)) document.querySelectorAll(".option")[e.key - 1]?.click();
  else if (e.key === "Enter" && !/BUTTON|SUMMARY|A/.test(e.target.tagName)) document.getElementById("next")?.click();
});
save(); applyLook();
loadDecks().then(() => go("home"));
