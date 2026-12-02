/* StoneIAM Academy app logic. Vanilla JS, no build step. Progress lives in this browser's localStorage. */
(function () {
  "use strict";
  const C = window.IAM;
  const KEY = "stoneiam-progress-v1";
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DAY = 86400000;

  /* ---------------- dates ---------------- */
  const iso = (d) => { const z = new Date(d); return z.getFullYear() + "-" + String(z.getMonth() + 1).padStart(2, "0") + "-" + String(z.getDate()).padStart(2, "0"); };
  const parse = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
  const today = () => iso(new Date());
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const fmt = (s, o) => parse(s).toLocaleDateString(undefined, o || { weekday: "short", month: "short", day: "numeric" });

  /* ---------------- state ---------------- */
  const blank = () => ({
    v: 1, setup: false, start: today(), minutes: 45, days: 6,
    done: {}, xp: 0, quiz: {}, feyn: {}, notes: {}, checks: {}, reflect: {}, review: {}, reviewGraded: false,
    cards: {}, newToday: { d: "", n: 0 }, activity: {}, log: {}, frontierSeen: 0, labs: {}, certs: {}, celebrated: {}
  });
  let st = blank();
  try { const raw = localStorage.getItem(KEY); if (raw) st = Object.assign(blank(), JSON.parse(raw)); } catch (e) { /* storage blocked: run in memory */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const bump = (kind, n = 1) => { const d = today(); st.activity[d] = st.activity[d] || {}; st.activity[d][kind] = (st.activity[d][kind] || 0) + n; };
  const addXP = (n, why) => { st.xp += n; toast(`<b>+${n} XP</b> ${esc(why || "")}`); };

  /* ---------------- course model ---------------- */
  const STAGES = C.stages;
  const COLORS = { s1: "var(--s1)", s2: "var(--s2)", s3: "var(--s3)", s4: "var(--s4)" };
  const ITEMS = [];
  STAGES.forEach((s) => {
    s.lessons.forEach((l, i) => ITEMS.push({ id: l.id, type: "lesson", stage: s.id, sn: s.n, min: l.min, title: l.title, short: s.n + "." + (i + 1), ref: l }));
    ITEMS.push({ id: s.id + "-chk", type: "checkpoint", stage: s.id, sn: s.n, min: 25, title: "Stage " + s.n + " checkpoint quiz", short: "Quiz", ref: s });
    ITEMS.push({ id: s.assignment.id, type: "assignment", stage: s.id, sn: s.n, min: s.assignment.min, title: s.assignment.title, short: "Task", ref: s.assignment });
    ITEMS.push({ id: s.capstone.id, type: "capstone", stage: s.id, sn: s.n, min: s.capstone.min, title: s.capstone.title, short: "Cap", ref: s.capstone });
  });
  const IDX = {}; ITEMS.forEach((it, i) => (IDX[it.id] = i));
  const stageOf = (id) => STAGES.find((s) => s.id === id);
  const isDone = (id) => !!st.done[id];
  const frontier = () => { const i = ITEMS.findIndex((it) => !isDone(it.id)); return i === -1 ? ITEMS.length : i; };
  const unlocked = (id) => IDX[id] <= frontier();
  const stageItems = (sid) => ITEMS.filter((it) => it.stage === sid);
  const stagePct = (sid) => { const a = stageItems(sid); return a.filter((x) => isDone(x.id)).length / a.length; };
  const TOTAL_MIN = ITEMS.reduce((a, b) => a + b.min, 0);

  const ALLCARDS = [];
  STAGES.forEach((s) => s.lessons.forEach((l) => l.cards.forEach((c, k) => ALLCARDS.push({ id: l.id + "-c" + k, lesson: l.id, stage: s.id, f: c.f, b: c.b }))));

  const LEVELS = [[0, "Identity Newcomer"], [250, "IAM Trainee"], [800, "Junior IAM Analyst"], [1600, "IAM Analyst"], [2600, "IAM Engineer"], [3600, "Senior IAM Engineer"], [4600, "IAM Architect"]];
  const level = () => { let i = 0; LEVELS.forEach((l, k) => { if (st.xp >= l[0]) i = k; }); const cur = LEVELS[i], nxt = LEVELS[i + 1]; return { i, name: cur[1], next: nxt ? nxt[1] : null, pct: nxt ? (st.xp - cur[0]) / (nxt[0] - cur[0]) : 1, need: nxt ? nxt[0] - st.xp : 0 }; };

  /* ---------------- schedule & pace ---------------- */
  const isStudyDay = (s) => { const w = parse(s).getDay(); if (st.days >= 7) return true; if (st.days === 6) return w !== 0; return w !== 0 && w !== 6; };
  function schedule() {
    const days = []; let d = st.start; while (!isStudyDay(d)) d = addDays(d, 1);
    let cur = { date: d, used: 0, parts: [] }; const B = st.minutes;
    ITEMS.forEach((it) => {
      let rem = it.min; const parts = Math.ceil(it.min / B) || 1; let p = 0;
      while (rem > 0) {
        if (cur.used >= B) { days.push(cur); d = addDays(cur.date, 1); while (!isStudyDay(d)) d = addDays(d, 1); cur = { date: d, used: 0, parts: [] }; }
        const take = Math.min(rem, B - cur.used); p++;
        cur.parts.push({ id: it.id, mins: take, part: p, of: Math.max(parts, p) }); cur.used += take; rem -= take;
      }
    });
    days.push(cur); return days;
  }
  function pace() {
    const sch = schedule(), t = today();
    let planned = 0; sch.forEach((d) => { if (d.date <= t) planned += d.used; });
    const done = ITEMS.filter((x) => isDone(x.id)).reduce((a, b) => a + b.min, 0);
    const delta = (done - planned) / st.minutes;
    let left = TOTAL_MIN - done, d = t, n = 0;
    while (left > 0 && n < 2000) { if (isStudyDay(d)) left -= st.minutes; if (left > 0) d = addDays(d, 1); n++; }
    return { planned, done, delta, finish: d, planEnd: sch[sch.length - 1].date, sch };
  }
  function nextUp() {
    const out = []; let budget = st.minutes;
    for (let i = frontier(); i < ITEMS.length && budget > 0; i++) { out.push(ITEMS[i]); budget -= ITEMS[i].min; }
    return out;
  }
  function streak() {
    let d = today(), n = 0;
    if (!st.activity[d]) d = addDays(d, -1);
    while (st.activity[d]) { n++; d = addDays(d, -1); }
    return n;
  }
  const activeLevel = (d) => { const a = st.activity[d]; if (!a) return 0; const s = Object.values(a).reduce((x, y) => x + y, 0); return s >= 8 ? 3 : s >= 3 ? 2 : 1; };

  /* ---------------- flashcards ---------------- */
  const INTERVALS = [0, 1, 2, 4, 8, 16, 32];
  const cardsUnlocked = () => ALLCARDS.filter((c) => isDone(c.lesson));
  function dueCards() {
    const t = today(); if (st.newToday.d !== t) st.newToday = { d: t, n: 0 };
    const seen = [], fresh = [];
    cardsUnlocked().forEach((c) => { const s = st.cards[c.id]; if (!s) fresh.push(c); else if (s.due <= t) seen.push(c); });
    return seen.concat(fresh.slice(0, Math.max(0, 20 - st.newToday.n)));
  }

  /* ---------------- icons ---------------- */
  const I = {
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18M8 15l2.5 2.5L16 13"/></svg>',
    path: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="19" r="2"/><circle cx="19" cy="5" r="2"/><path d="M7 19h7a3.5 3.5 0 0 0 0-7h-4a3.5 3.5 0 0 1 0-7h7"/></svg>',
    review: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="14" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/></svg>',
    labs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7 15h10"/></svg>',
    certs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/></svg>',
    glossary: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/></svg>',
    plan: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    sources: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>',
    flame: '<svg viewBox="0 0 24 24"><path fill="var(--warn)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path fill="var(--gold)" d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>',
    key: '<svg viewBox="0 0 24 24" fill="none" stroke="var(--accent)" stroke-width="2.4" stroke-linecap="round"><circle cx="8" cy="9" r="4.5"/><path d="M11.5 12l8 8m-3-3l2-2m-4.5-.5l1.8-1.8"/></svg>'
  };
  const NAV = [["today", "Today"], ["path", "Path"], ["review", "Flashcards"], ["labs", "Labs"], ["certs", "Certifications"], ["glossary", "Glossary"], ["plan", "Pace & backup"], ["sources", "Sources"]];
  const TABS = ["today", "path", "review", "labs", "plan"];

  /* ---------------- UI helpers ---------------- */
  function toast(html) {
    const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; $("#toasts").appendChild(t);
    setTimeout(() => { t.style.transition = "opacity .4s"; t.style.opacity = "0"; setTimeout(() => t.remove(), 400); }, 2600);
  }
  function modal(html, onClose) {
    const r = $("#modalroot"); r.innerHTML = `<div class="scrim" role="dialog" aria-modal="true"><div class="modal">${html}</div></div>`;
    const close = () => { r.innerHTML = ""; onClose && onClose(); };
    r.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", close));
    $(".scrim", r).addEventListener("click", (e) => { if (e.target.classList.contains("scrim")) close(); });
    const f = r.querySelector("[data-close]"); f && f.focus();
  }
  function sparks(host) {
    const cols = ["var(--s1)", "var(--s2)", "var(--s3)", "var(--s4)", "var(--gold)"];
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("i"); s.className = "spark";
      const a = Math.random() * Math.PI * 2, r = 70 + Math.random() * 90;
      s.style.cssText = `left:50%;top:70px;background:${cols[i % 5]};--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r}px;animation-delay:${0.9 + Math.random() * 0.2}s`;
      host.appendChild(s);
    }
  }
  const typeIcon = (it) => ({ lesson: it.short, checkpoint: "Q", assignment: "A", capstone: "★" }[it.type]);
  const typeName = (t) => ({ lesson: "Lesson", checkpoint: "Checkpoint", assignment: "Assignment", capstone: "Capstone project" }[t]);
  const ring = (pct, col) => { const c = 2 * Math.PI * 24; return `<svg class="ring" viewBox="0 0 56 56" style="--sc:${col}"><circle class="bgc" cx="28" cy="28" r="24"/><circle class="fg" cx="28" cy="28" r="24" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - pct)}"/><text x="28" y="33" text-anchor="middle" font-family="Sora" font-weight="700" font-size="14" fill="var(--ink)">${Math.round(pct * 100)}%</text></svg>`; };
  const animateRings = (root) => requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll(".ring .fg").forEach((c) => (c.style.strokeDashoffset = c.dataset.off))));
  const animateBars = (root) => requestAnimationFrame(() => requestAnimationFrame(() => root.querySelectorAll("[data-w]").forEach((b) => (b.style.width = b.dataset.w))));

  /* ---------------- completion ---------------- */
  function complete(id, xp) {
    if (isDone(id)) return;
    const it = ITEMS[IDX[id]];
    st.done[id] = today(); bump("items"); addXP(xp, typeName(it.type) + " complete");
    save(); renderChrome();
    const s = stageOf(it.stage);
    if (it.type === "capstone" && !st.celebrated[s.id]) { st.celebrated[s.id] = 1; save(); celebrateStage(s); }
    else if (it.type === "lesson") toast(`Unlocked ${s.lessons.find((l) => l.id === id).cards.length} new flashcards`);
  }
  function celebrateStage(s) {
    const nxt = STAGES[s.n];
    modal(`<div style="position:relative;width:100%;display:flex;justify-content:center">
      <svg class="lockart" width="120" height="130" viewBox="0 0 120 130" aria-hidden="true">
        <path class="shackle" d="M38 62V40a22 22 0 0 1 44 0v22" fill="none" stroke="var(--gold)" stroke-width="12" stroke-linecap="round"/>
        <g class="body"><rect x="22" y="58" width="76" height="62" rx="14" fill="${COLORS[s.id]}"/><circle cx="60" cy="84" r="8" fill="var(--surface)"/><rect x="56" y="88" width="8" height="16" rx="3" fill="var(--surface)"/></g>
      </svg></div>
      <span class="eyebrow">Stage ${s.n} complete</span>
      <h2>${esc(s.title)} mastered</h2>
      <p class="muted" style="margin:0">You earned the <strong>${esc(s.role)}</strong> badge.${nxt ? ` Stage ${nxt.n}, <strong>${esc(nxt.title)}</strong>, is now unlocked.` : " You finished the whole course."}</p>
      <div class="row" style="justify-content:center"><a class="btn primary" href="#path" data-close>See your path</a></div>`);
    sparks($(".modal > div"));
  }

  /* ---------------- chrome ---------------- */
  function renderChrome() {
    const r = location.hash.slice(1) || "today"; const base = r.split("-")[0];
    const cur = (k) => (k === base || (k === "path" && (base === "item" || base === "stage")) ? ' aria-current="page"' : "");
    const due = dueCards().length;
    $("#nav").innerHTML = NAV.map(([k, n]) => `<a href="#${k}"${cur(k)}>${I[k]}<span>${n}</span>${k === "review" && due ? `<span class="badge">${due}</span>` : ""}</a>`).join("");
    $("#tabbar").innerHTML = TABS.map((k) => `<a href="#${k}"${cur(k)}>${I[k]}<span>${NAV.find((n) => n[0] === k)[1].split(" ")[0]}</span></a>`).join("");
    const lv = level();
    $("#railfoot").innerHTML = `<div class="eyebrow" style="margin-bottom:6px">Your title</div><div style="font-weight:600;color:var(--ink)">${esc(lv.name)}</div><div class="num">${st.xp} XP${lv.next ? ` · ${lv.need} to ${esc(lv.next)}` : ""}</div>`;
  }
  function topbar(title, sub) {
    const lv = level(), sk = streak();
    return `<div class="topbar"><div class="stack" style="gap:4px;min-width:0">${sub ? `<span class="eyebrow">${sub}</span>` : ""}<h1>${title}</h1></div>
      <div class="stats"><span class="stat" title="Days in a row with study activity">${I.flame}<span class="num">${sk}</span> day${sk === 1 ? "" : "s"}</span>
      <span class="stat" title="${esc(lv.name)}">${I.star}<span class="num">${st.xp}</span> XP <span class="xpbar"><i data-w="${Math.round(lv.pct * 100)}%" style="width:0"></i></span></span></div></div>`;
  }

  /* ---------------- views ---------------- */
  const V = {};

  V.today = function () {
    const p = pace(), up = nextUp(), due = dueCards().length, t = today(), log = st.log[t];
    const deltaTxt = Math.abs(p.delta) < 0.5 ? ["On track", "accent"] : p.delta > 0 ? [`${p.delta.toFixed(1)} days ahead`, "good"] : [`${Math.abs(p.delta).toFixed(1)} days behind`, "warn"];
    const pctDone = p.done / TOTAL_MIN, pctPlan = Math.min(1, p.planned / TOTAL_MIN);
    const hour = new Date().getHours(); const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
    const days = []; for (let i = 83; i >= 0; i--) days.push(addDays(t, -i));
    const pad = parse(days[0]).getDay();
    let html = topbar(greet, fmt(t, { weekday: "long", month: "long", day: "numeric" }));
    if (!st.setup) html += setupCard();
    html += `<div class="hero">
      <section class="card raised mission" aria-labelledby="m-h">
        <div class="row"><h2 id="m-h">Today's mission</h2><span class="spacer"></span><span class="chip">${st.minutes} min budget</span></div>
        ${up.length ? up.map((it) => missionRow(it)).join("") : `<p>You have finished every lesson, assignment and capstone. Keep your memory sharp with flashcards and a lab rebuild.</p>`}
        <a class="mitem" href="#review"><span class="ico" style="background:var(--gold);color:#1b1400"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="3" width="14" height="16" rx="2"/><path d="M4 7v12a2 2 0 0 0 2 2h10"/></svg></span><span class="t"><b>Flashcard review</b><small>${due ? `${due} card${due === 1 ? "" : "s"} due · about ${Math.max(2, Math.round(due * 0.4))} min` : cardsUnlocked().length ? "All caught up for today" : "Cards unlock as you finish lessons"}</small></span><span class="chip ${due ? "gold" : "good"}">${due ? "Due" : "Done"}</span></a>
      </section>
      <section class="card stack" aria-labelledby="p-h">
        <h2 id="p-h">Pace check</h2>
        <div class="pace"><strong class="num">${Math.round(pctDone * 100)}%</strong><span class="chip ${deltaTxt[1]}">${deltaTxt[0]}</span></div>
        <div class="meter" title="Filled: done. Line: where your plan expects you today."><i data-w="${(pctDone * 100).toFixed(1)}%" style="width:0"></i><b style="left:${(pctPlan * 100).toFixed(1)}%"></b></div>
        <div class="muted" style="font-size:.88rem">Plan expects ${Math.round(pctPlan * 100)}% by today. At ${st.minutes} min a day, ${st.days} days a week, you finish around <strong style="color:var(--ink)">${fmt(p.finish, { month: "long", day: "numeric", year: "numeric" })}</strong>.</div>
        <div class="track4">${STAGES.map((s) => `<div><div class="bar"><i data-w="${Math.round(stagePct(s.id) * 100)}%" style="background:${COLORS[s.id]}"></i></div><small>${s.n}. ${esc(s.title)}</small></div>`).join("")}</div>
      </section></div>`;

    html += `<div class="grid g2">
      <section class="card stack" aria-labelledby="c-h">
        <div class="row"><h2 id="c-h">Daily progress check</h2><span class="spacer"></span>${log ? '<span class="chip good">Checked in</span>' : '<span class="chip warn">Not yet today</span>'}</div>
        <p class="muted" style="margin:0;font-size:.9rem">Two minutes at the end of each session. Rating your confidence tells you what to revisit; writing one sentence locks it in.</p>
        <label class="f" for="ci-min">Minutes studied today<input id="ci-min" type="number" min="0" max="600" value="${log ? log.min : st.minutes}"></label>
        <div class="f" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:.88rem">How confident do you feel about today's topic?
          <div class="seg" id="ci-conf" role="group" aria-label="Confidence">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-v="${n}" aria-pressed="${log && log.conf === n}">${["Lost", "Shaky", "OK", "Good", "Solid"][n - 1]}</button>`).join("")}</div></div>
        <label class="f" for="ci-note">One thing I learned, in my own words<textarea id="ci-note" style="min-height:70px" placeholder="e.g. PKCE stops a stolen authorization code from being redeemed.">${log ? esc(log.note) : ""}</textarea></label>
        <div class="row"><button class="btn primary" id="ci-save">${log ? "Update check-in" : "Save check-in"}</button><span class="muted" style="font-size:.85rem">${log ? "Saved " + esc(log.at || "") : "+10 XP once a day"}</span></div>
      </section>
      <section class="card stack" aria-labelledby="f-h">
        <h2 id="f-h">Focus timer</h2>
        <p class="muted" style="margin:0;font-size:.9rem">Study in 25-minute blocks with a 5-minute break. Finished blocks are added to today's minutes.</p>
        <div class="row"><span class="timer num" id="tm">25:00</span><span class="spacer"></span><div class="seg" id="tm-len"><button data-m="25" aria-pressed="true">25</button><button data-m="45" aria-pressed="false">45</button><button data-m="5" aria-pressed="false">Break</button></div></div>
        <div class="row"><button class="btn primary" id="tm-go">Start</button><button class="btn" id="tm-reset">Reset</button></div>
        <div class="eyebrow" style="margin-top:6px">Last 12 weeks</div>
        <div class="heat" aria-label="Study activity heatmap">${"<span style='visibility:hidden'></span>".repeat(pad)}${days.map((d) => `<span data-l="${activeLevel(d)}" class="${d === t ? "today" : ""}" title="${fmt(d)}"></span>`).join("")}</div>
      </section></div>`;

    html += `<section class="stack" aria-labelledby="w-h"><div class="row"><h2 id="w-h">This week's plan</h2><span class="spacer"></span><a href="#plan" class="btn sm">Change pace</a></div>${weekPlan(p.sch)}</section>`;
    html += `<section class="card stack"><h2>How to learn this fast</h2><div class="grid g3">
      <div><h3>Preview, read, recall</h3><p class="muted" style="margin:.3em 0 0">Skim the key points first, read the lesson, then close it and write the idea in the "explain it" box before the quiz.</p></div>
      <div><h3>Space your reviews</h3><p class="muted" style="margin:.3em 0 0">Flashcards come back after 1, 2, 4, 8, 16 and 32 days. Ten minutes a day beats an hour on Sunday.</p></div>
      <div><h3>Build while you learn</h3><p class="muted" style="margin:.3em 0 0">Every stage ends in a lab you can show employers. Start the matching lab as soon as you open a stage.</p></div></div></section>`;
    $("#view").innerHTML = html;
    animateBars($("#view"));
    bindSetup();
    // check-in
    let conf = log ? log.conf : 0;
    $("#ci-conf").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; conf = +b.dataset.v; $("#ci-conf").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); });
    $("#ci-save").addEventListener("click", () => {
      if (!conf) { toast("Pick a confidence level first"); return; }
      const first = !st.log[t];
      st.log[t] = { min: Math.max(0, +$("#ci-min").value || 0), conf, note: $("#ci-note").value.trim(), at: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) };
      if (first) { bump("checkin"); addXP(10, "Daily check-in"); } else toast("Check-in updated");
      save(); renderChrome(); V.today();
    });
    bindTimer();
  };
  function missionRow(it) {
    const s = stageOf(it.stage);
    return `<a class="mitem" href="#item-${it.id}"><span class="ico" style="background:${COLORS[s.id]}">${typeIcon(it)}</span><span class="t"><b>${esc(it.title)}</b><small>${typeName(it.type)} · Stage ${s.n} · about ${it.min} min${it.min > st.minutes ? ` (spans ${Math.ceil(it.min / st.minutes)} sessions)` : ""}</small></span><span class="chip accent">Start</span></a>`;
  }
  function weekPlan(sch) {
    const t = today(); const out = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(t, i); const day = sch.find((x) => x.date === d);
      out.push(`<div class="card" style="padding:12px;display:flex;flex-direction:column;gap:6px;min-width:0;${d === t ? "border-color:var(--accent)" : ""}">
        <div class="row" style="gap:6px"><b style="font-family:var(--f-display)">${fmt(d, { weekday: "short" })}</b><span class="muted num" style="font-size:.8rem">${fmt(d, { month: "short", day: "numeric" })}</span></div>
        ${day ? day.parts.map((p) => { const it = ITEMS[IDX[p.id]]; return `<a href="#item-${it.id}" style="text-decoration:none;color:var(--ink);font-size:.84rem;line-height:1.35;display:flex;gap:6px;${isDone(it.id) ? "opacity:.55;text-decoration:line-through" : ""}"><i style="width:8px;height:8px;border-radius:50%;margin-top:6px;flex:none;background:${COLORS[it.stage]}"></i><span>${esc(it.title)}${p.of > 1 ? ` <span class="muted">(${p.part}/${p.of})</span>` : ""}</span></a>`; }).join("") : `<span class="muted" style="font-size:.84rem">${isStudyDay(d) ? "Plan ahead of schedule: review or labs" : "Rest day · flashcards only"}</span>`}
      </div>`);
    }
    return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px">${out.join("")}</div>`;
  }
  function setupCard() {
    return `<section class="card raised stack" style="border-color:var(--accent)" aria-labelledby="su-h"><h2 id="su-h">Set your daily pace</h2>
      <p class="muted" style="margin:0">Pick how much time you can give each day. The plan, the pace check and your finish date all follow from this. You can change it any time.</p>
      ${paceControls()}
      <div class="row"><button class="btn primary" id="su-go">Start my plan</button><span class="muted" style="font-size:.85rem" id="su-est"></span></div></section>`;
  }
  function paceControls() {
    return `<div class="grid g3">
      <div class="f" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:.88rem">Minutes per day<div class="seg" id="pc-min">${[20, 30, 45, 60, 90].map((m) => `<button type="button" data-v="${m}" aria-pressed="${st.minutes === m}">${m}</button>`).join("")}</div></div>
      <div class="f" style="display:flex;flex-direction:column;gap:6px;font-weight:600;font-size:.88rem">Study days per week<div class="seg" id="pc-days">${[5, 6, 7].map((m) => `<button type="button" data-v="${m}" aria-pressed="${st.days === m}">${m}</button>`).join("")}</div></div>
      <label class="f" for="pc-start">Start date<input type="date" id="pc-start" value="${st.start}"></label></div>`;
  }
  function bindPace(onChange) {
    const seg = (id, key) => { const el = $(id); if (!el) return; el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st[key] = +b.dataset.v; el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); save(); onChange(); }); };
    seg("#pc-min", "minutes"); seg("#pc-days", "days");
    const sd = $("#pc-start"); sd && sd.addEventListener("change", () => { if (/^\d{4}-\d{2}-\d{2}$/.test(sd.value)) { st.start = sd.value; save(); onChange(); } });
  }
  function bindSetup() {
    const est = () => { const e = $("#su-est"); if (e) { const sch = schedule(); e.textContent = `${sch.length} study days · finish around ${fmt(sch[sch.length - 1].date, { month: "long", day: "numeric", year: "numeric" })}`; } };
    if (!$("#su-go")) return; est(); bindPace(est);
    $("#su-go").addEventListener("click", () => { st.setup = true; save(); toast("Plan saved. Your first lesson is ready."); V.today(); });
  }
  let timer = { left: 1500, len: 1500, run: null };
  function bindTimer() {
    const show = () => { const m = Math.floor(timer.left / 60), s = timer.left % 60; const el = $("#tm"); if (el) el.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0"); const g = $("#tm-go"); if (g) g.textContent = timer.run ? "Pause" : timer.left < timer.len ? "Resume" : "Start"; };
    show();
    $("#tm-len").querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.m * 60 === timer.len));
    $("#tm-len").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; clearInterval(timer.run); timer = { len: +b.dataset.m * 60, left: +b.dataset.m * 60, run: null }; $("#tm-len").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); show(); });
    $("#tm-go").addEventListener("click", () => {
      if (timer.run) { clearInterval(timer.run); timer.run = null; show(); return; }
      timer.run = setInterval(() => {
        timer.left--; show();
        if (timer.left <= 0) {
          clearInterval(timer.run); timer.run = null; const mins = Math.round(timer.len / 60);
          if (timer.len > 300) { const t = today(); bump("focus"); st.focus = st.focus || {}; st.focus[t] = (st.focus[t] || 0) + mins; if (st.log[t]) st.log[t].min += mins; save(); toast(`<b>Focus block done.</b> ${mins} min logged. Take a 5-minute break.`); }
          else toast("Break over. Back to it.");
          timer.left = timer.len; show();
        }
      }, 1000); show();
    });
    $("#tm-reset").addEventListener("click", () => { clearInterval(timer.run); timer.run = null; timer.left = timer.len; show(); });
  }

  /* ----- path map ----- */
  V.path = function () {
    const fr = frontier();
    let html = topbar("Your learning path", "Four stages · " + ITEMS.length + " steps");
    html += `<div class="grid g4 stages">${STAGES.map((s) => { const pct = stagePct(s.id); const locked = IDX[s.lessons[0].id] > fr; return `<a href="#stage-${s.id}" class="card stagecard ${locked ? "locked" : ""}" style="--sc:${COLORS[s.id]}"><div class="row" style="flex-wrap:nowrap">${ring(pct, COLORS[s.id])}<div style="min-width:0"><span class="eyebrow">Stage ${s.n}</span><h3>${esc(s.title)}</h3></div></div><span class="muted" style="font-size:.85rem">${locked ? "Locked · finish Stage " + (s.n - 1) + " capstone" : pct === 1 ? "Complete · " + esc(s.role) : esc(s.tagline)}</span></a>`; }).join("")}</div>`;
    html += `<div class="pathwrap" id="pathwrap"></div>
      <div class="legend"><span><svg width="16" height="16"><circle cx="8" cy="8" r="7" fill="var(--s1)"/></svg>Lesson</span><span><svg width="16" height="16"><rect x="2" y="2" width="12" height="12" rx="2" transform="rotate(45 8 8)" fill="var(--s2)"/></svg>Checkpoint quiz</span><span><svg width="16" height="16"><rect x="1" y="1" width="14" height="14" rx="3" fill="var(--s3)"/></svg>Assignment</span><span><svg width="16" height="16"><path d="M8 1l6 3.5v7L8 15l-6-3.5v-7z" fill="var(--s4)"/></svg>Capstone (stage gate)</span><span><svg width="16" height="16"><circle cx="8" cy="8" r="6" fill="none" stroke="var(--locked)" stroke-width="2"/></svg>Locked</span></div>`;
    $("#view").innerHTML = html; animateRings($("#view")); animateBars($("#view"));
    drawPath();
  };
  let lastCols = 0;
  function drawPath() {
    const host = $("#pathwrap"); if (!host) return;
    const cols = host.clientWidth < 640 ? 3 : 5; lastCols = cols;
    const W = cols * 200, rowH = 150, top = 70, fr = frontier();
    const pos = ITEMS.map((_, i) => { const r = Math.floor(i / cols), c = i % cols; const cc = r % 2 ? cols - 1 - c : c; return { x: 100 + cc * 200, y: top + r * rowH }; });
    const H = top + Math.ceil(ITEMS.length / cols) * rowH - 20;
    const segD = (i) => { const a = pos[i], b = pos[i + 1]; if (a.y === b.y) return `M${a.x} ${a.y} L${b.x} ${b.y}`; const dx = a.x > W / 2 ? 95 : -95; return `M${a.x} ${a.y} C${a.x + dx} ${a.y} ${b.x + dx} ${b.y} ${b.x} ${b.y}`; };
    const seen = Math.min(st.frontierSeen || 0, fr);
    let segs = "", lit = "";
    for (let i = 0; i < ITEMS.length - 1; i++) {
      segs += `<path class="seg-line" d="${segD(i)}"/>`;
      if (i < fr) {
        const anim = seen < fr && i >= seen;
        const delay = anim ? (i - seen) * 0.55 : 0;
        lit += `<path class="seg-lit ${anim ? "anim" : ""}" d="${segD(i)}" stroke="${COLORS[ITEMS[i + 1].stage]}" ${anim ? `pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" style="animation-delay:${delay}s"` : ""}/>`;
      }
    }
    let nodes = "";
    ITEMS.forEach((it, i) => {
      const p = pos[i], done = isDone(it.id), cur = i === fr, locked = i > fr; const col = locked ? "var(--locked)" : COLORS[it.stage];
      const fill = done ? col : "var(--surface)"; const tcol = done ? "#fff" : locked ? "var(--muted)" : col;
      const R = it.type === "capstone" ? 34 : 27;
      let shape;
      if (it.type === "checkpoint") shape = `<rect class="disc" x="${-R * 0.8}" y="${-R * 0.8}" width="${R * 1.6}" height="${R * 1.6}" rx="7" transform="rotate(45)" fill="${fill}" stroke="${col}"/>`;
      else if (it.type === "assignment") shape = `<rect class="disc" x="${-R}" y="${-R}" width="${R * 2}" height="${R * 2}" rx="12" fill="${fill}" stroke="${col}"/>`;
      else if (it.type === "capstone") { const h = [0, 1, 2, 3, 4, 5].map((k) => { const a = Math.PI / 3 * k - Math.PI / 2; return (Math.cos(a) * R).toFixed(1) + "," + (Math.sin(a) * R).toFixed(1); }).join(" "); shape = `<polygon class="disc" points="${h}" fill="${fill}" stroke="${col}"/>`; }
      else shape = `<circle class="disc" r="${R}" fill="${fill}" stroke="${col}"/>`;
      const label = it.type === "capstone" ? (done ? "★" : "CAP") : it.type === "checkpoint" ? "Q" : it.type === "assignment" ? "A" : it.short;
      const title = it.title.length > 22 ? it.title.slice(0, 21) + "…" : it.title;
      const isNew = seen < fr && i > seen && i <= fr;
      nodes += `<g class="node ${cur ? "current" : ""}" transform="translate(${p.x} ${p.y})" tabindex="0" role="link" aria-label="${esc(typeName(it.type) + ": " + it.title + (done ? " (done)" : locked ? " (locked)" : " (next)"))}" data-id="${it.id}">
        ${cur ? `<circle class="halo" r="${R + 2}" fill="none" stroke="${col}" stroke-width="3"/>` : ""}
        <g class="${isNew ? "pop" : ""}" style="${isNew ? `animation-delay:${(i - seen - 1) * 0.55 + 0.45}s` : ""}">${shape}
        <text y="${it.type === "capstone" && !done ? 5 : 6}" text-anchor="middle" font-size="${it.type === "capstone" && !done ? 13 : label.length > 2 ? 14 : 17}" fill="${tcol}">${label}</text></g>
        <text class="lbl" y="${R + 22}" text-anchor="middle" font-size="13">${esc(title)}</text>
        <title>${esc(it.title)}</title></g>`;
    });
    const from = pos[Math.max(0, Math.min(seen, ITEMS.length - 1))], to = pos[Math.min(fr, ITEMS.length - 1)];
    const trav = `<g id="traveler" style="transform:translate(${from.x}px,${from.y - 52}px)"><g transform="translate(-14 -14)"><circle cx="14" cy="14" r="15" fill="var(--gold)"/><g transform="translate(3 3) scale(.92)"><circle cx="8" cy="9" r="4.2" fill="none" stroke="#1b1400" stroke-width="2.4"/><path d="M11.3 12l7 7m-2.6-2.6l1.8-1.8" stroke="#1b1400" stroke-width="2.4" stroke-linecap="round"/></g></g></g>`;
    host.innerHTML = `<svg id="pathsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Course path: ${fr} of ${ITEMS.length} steps complete">${segs}${lit}${nodes}${fr < ITEMS.length ? trav : ""}</svg>`;
    host.querySelectorAll(".node").forEach((n) => { const go = () => (location.hash = "item-" + n.dataset.id); n.addEventListener("click", go); n.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } }); });
    const tv = $("#traveler");
    if (tv && (from.x !== to.x || from.y !== to.y)) { const delay = Math.max(0, (fr - seen - 1) * 0.55); setTimeout(() => { if (tv.isConnected) tv.style.transform = `translate(${to.x}px,${to.y - 52}px)`; }, 80 + delay * 1000); }
    st.frontierSeen = fr; save();
  }
  window.addEventListener("resize", () => { const h = $("#pathwrap"); if (h && (h.clientWidth < 640 ? 3 : 5) !== lastCols) { const keep = st.frontierSeen; drawPath(); st.frontierSeen = keep; } });

  /* ----- stage overview ----- */
  V.stage = function (sid) {
    const s = stageOf(sid); if (!s) return V.path();
    const items = stageItems(sid), fr = frontier();
    let html = `<div style="--sc:${COLORS[s.id]}" class="stack"><a href="#path" class="muted" style="font-size:.88rem">← All stages</a>
      <div class="lhead"><span class="eyebrow">Stage ${s.n} · earns ${esc(s.role)}</span><h1>${esc(s.title)}</h1><p style="margin:0" class="read">${esc(s.tagline)}</p>
      <div class="row">${ring(stagePct(sid), COLORS[s.id])}<span class="muted">${items.filter((x) => isDone(x.id)).length} of ${items.length} steps · about ${Math.round(items.reduce((a, b) => a + b.min, 0) / 60)} hours</span></div></div></div>
      <div class="grid g2"><section class="card stack"><h2>By the end you can</h2><ul style="margin:0;padding-left:1.2em">${s.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul></section>
      <section class="card stack"><h2>Further reading</h2><div class="stack" style="gap:6px">${s.reading.map((r) => `<a class="lnk" href="${esc(r.u)}" target="_blank" rel="noopener"><b>${esc(r.t)}</b><small>${esc(new URL(r.u).hostname.replace("www.", ""))}</small></a>`).join("")}</div></section></div>
      <section class="stack" style="--sc:${COLORS[s.id]}"><h2>Steps</h2><div class="ilist">${items.map((it) => { const i = IDX[it.id]; const cls = isDone(it.id) ? "done" : i === fr ? "next" : i > fr ? "locked" : ""; return `<a class="irow ${cls}" href="#item-${it.id}"><span class="st">${isDone(it.id) ? "✓" : typeIcon(it)}</span><span class="t"><b>${esc(it.title)}</b><small class="muted">${typeName(it.type)} · ${it.min} min</small></span>${i === fr ? '<span class="chip accent">Next</span>' : i > fr ? '<span class="chip">Locked</span>' : ""}</a>`; }).join("")}</div></section>`;
    $("#view").innerHTML = html; animateRings($("#view"));
  };

  /* ----- item router ----- */
  V.item = function (id) {
    const it = ITEMS[IDX[id]]; if (!it) return V.path();
    const s = stageOf(it.stage), i = IDX[id], locked = i > frontier();
    const prev = ITEMS[i - 1], next = ITEMS[i + 1];
    const head = `<div style="--sc:${COLORS[s.id]}" class="stack"><a href="#stage-${s.id}" class="muted" style="font-size:.88rem">← Stage ${s.n}: ${esc(s.title)}</a>
      <div class="lhead"><div class="row"><span class="eyebrow">${typeName(it.type)}${it.type === "lesson" ? " " + it.short : ""} · about ${it.min} min</span><span class="spacer"></span>${isDone(id) ? '<span class="chip good">Completed</span>' : locked ? '<span class="chip">Locked</span>' : '<span class="chip accent">Up next</span>'}</div>
      <h1>${esc(it.title)}</h1>${it.ref.summary ? `<p style="margin:0" class="read">${esc(it.ref.summary)}</p>` : ""}
      ${locked ? `<div class="callout" style="margin:0">You can read ahead, but this step only counts once you finish <a href="#item-${ITEMS[frontier()].id}">${esc(ITEMS[frontier()].title)}</a>.</div>` : ""}</div></div>`;
    const foot = `<div class="row" style="justify-content:space-between">${prev ? `<a class="btn" href="#item-${prev.id}">← ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a class="btn" href="#item-${next.id}">${esc(next.title)} →</a>` : ""}</div>`;
    let body = "";
    if (it.type === "lesson") body = lessonView(it, locked);
    else if (it.type === "checkpoint") body = checkpointView(it, locked);
    else body = taskView(it, locked);
    $("#view").innerHTML = head + body + foot;
    window.scrollTo(0, 0);
    bindItem(it, locked);
  };

  function lessonView(it, locked) {
    const l = it.ref, q = st.quiz[l.id];
    return `<section class="card stack"><span class="eyebrow">Preview: key points</span><div class="kp">${l.keypoints.map((k) => `<span>${esc(k)}</span>`).join("")}</div></section>
      <article class="card prose">${l.body}</article>
      <section class="card stack"><h2>Explain it in your own words</h2><p class="muted" style="margin:0">Close the lesson in your head and write two or three sentences as if teaching a new colleague. Gaps you find here are exactly what to reread.</p>
        <textarea id="feyn" placeholder="Explain ${esc(l.title.toLowerCase())} in plain words…">${esc(st.feyn[l.id] || "")}</textarea></section>
      <section class="card stack"><div class="row"><h2>Quick quiz</h2><span class="spacer"></span>${q ? `<span class="chip ${q.s >= 2 ? "good" : "warn"}">Best: ${q.s}/${q.t}</span>` : ""}</div>
        <p class="muted" style="margin:0">Answer all three. You need 2 of 3 to complete the lesson.</p><div id="quiz">${quizHTML(l.quiz, "lq")}</div>
        <div class="row"><button class="btn primary" id="q-check">Check answers</button><button class="btn" id="q-retry" hidden>Try again</button>
        <span class="spacer"></span><button class="btn gold" id="done-btn" ${isDone(l.id) || locked || !(q && q.s >= 2) ? "disabled" : ""}>${isDone(l.id) ? "Completed" : "Complete lesson +50 XP"}</button></div></section>
      <section class="card stack"><h2>My notes</h2><textarea id="notes" placeholder="Commands, links, questions to follow up…">${esc(st.notes[l.id] || "")}</textarea></section>`;
  }
  function quizHTML(qs, pfx) {
    return qs.map((q, n) => `<div class="q" data-n="${n}"><b>${n + 1}. ${esc(q.q)}</b>${q.o.map((o, k) => `<button type="button" class="opt" data-k="${k}" aria-pressed="false"><span class="k">${"ABCD"[k]}</span><span>${esc(o)}</span></button>`).join("")}<div class="why" hidden></div></div>`).join("");
  }
  function runQuiz(root, qs, onScore) {
    const pick = {};
    root.querySelectorAll(".q").forEach((qe) => qe.addEventListener("click", (e) => { const b = e.target.closest(".opt"); if (!b || qe.dataset.locked) return; pick[qe.dataset.n] = +b.dataset.k; qe.querySelectorAll(".opt").forEach((x) => x.setAttribute("aria-pressed", x === b)); }));
    return {
      check() {
        if (Object.keys(pick).length < qs.length) { toast("Answer every question first"); return null; }
        let s = 0;
        root.querySelectorAll(".q").forEach((qe) => { const n = +qe.dataset.n, q = qs[n]; qe.dataset.locked = 1; const ok = pick[n] === q.a; if (ok) s++;
          qe.querySelectorAll(".opt").forEach((o) => { const k = +o.dataset.k; if (k === q.a) o.classList.add("right"); else if (k === pick[n]) o.classList.add("wrong"); });
          const w = qe.querySelector(".why"); w.hidden = false; w.innerHTML = (ok ? "<strong style='color:var(--good)'>Correct.</strong> " : "<strong style='color:var(--bad)'>Not quite.</strong> ") + esc(q.why); });
        onScore(s); return s;
      }
    };
  }
  function checkpointView(it, locked) {
    const q = st.quiz[it.id];
    return `<section class="card stack"><h2>Stage ${it.sn} checkpoint</h2><p class="muted" style="margin:0">Eight questions drawn at random from this stage's lessons. Score 6 or more to pass and unlock the assignment. Each retake draws a new mix, which is itself good practice.</p>
      ${q ? `<span class="chip ${q.s >= 6 ? "good" : "warn"}">Best: ${q.s}/8</span>` : ""}
      <div id="quiz"></div><div class="row"><button class="btn primary" id="q-check">Check answers</button><button class="btn" id="q-retry">New questions</button><span class="spacer"></span>
      <button class="btn gold" id="done-btn" ${isDone(it.id) || locked || !(q && q.s >= 6) ? "disabled" : ""}>${isDone(it.id) ? "Passed" : "Complete checkpoint +80 XP"}</button></div></section>`;
  }
  function taskView(it, locked) {
    const a = it.ref, isCap = it.type === "capstone", list = isCap ? a.milestones : a.steps, chk = st.checks[it.id] || {};
    const extra = isCap ? a.rubric : a.deliverables;
    const lab = C.labs.filter((l) => l.stage === it.sn);
    return `<section class="card prose"><p style="font-size:1.02rem">${esc(a.brief)}</p>${isCap ? `<p class="muted">Capstones are the gate to the next stage. Expect to spread this over several sessions; tick milestones as you go and your progress is kept.</p>` : ""}
      ${lab.length ? `<p class="muted">Matching labs: ${lab.map((l) => `<a href="#labs">${esc(l.title)}</a>`).join(", ")}</p>` : ""}</section>
      ${a.interactive === "review" ? reviewHTML() : ""}
      <div class="grid g2"><section class="card stack"><h2>${isCap ? "Milestones" : "Steps"}</h2><div>${list.map((x, k) => checkRow(it.id, "m" + k, x, chk)).join("")}</div></section>
      <section class="card stack"><h2>${isCap ? "Self-assessment rubric" : "Deliverables"}</h2><div>${extra.map((x, k) => checkRow(it.id, "d" + k, x, chk)).join("")}</div>
      <p class="muted" style="font-size:.85rem;margin:0">Tick every line to complete this ${isCap ? "capstone" : "assignment"}.</p></section></div>
      <section class="card stack"><h2>${isCap ? "Project log" : "Your work"}</h2><p class="muted" style="margin:0">${esc(a.reflectPrompt || "Paste links to your repo, screenshots and what you learned. Saved on this device.")}</p><textarea id="reflect" style="min-height:160px">${esc(st.reflect[it.id] || "")}</textarea></section>
      <div class="row"><span class="spacer"></span><button class="btn gold" id="done-btn" ${isDone(it.id) || locked ? "disabled" : ""}>${isDone(it.id) ? "Completed" : isCap ? "Complete capstone +300 XP" : "Complete assignment +120 XP"}</button></div>`;
  }
  const checkRow = (id, k, txt, chk) => `<label class="check ${chk[k] ? "on" : ""}"><input type="checkbox" data-k="${k}" ${chk[k] ? "checked" : ""}><span>${esc(txt)}</span></label>`;
  function reviewHTML() {
    const g = st.reviewGraded;
    return `<section class="card stack"><div class="row"><h2>Q4 access review: Lumen Clinic</h2><span class="spacer"></span><span id="rv-score">${g ? scoreChip() : ""}</span></div>
      <div class="rtable"><table><thead><tr><th>Account</th><th>Department</th><th>HR status</th><th>Last login</th><th>Entitlements</th><th>Decision</th></tr></thead><tbody>
      ${C.review.map((r) => { const v = st.review[r.id]; const ok = g && v === r.ans; return `<tr><td class="mono">${esc(r.user)}</td><td>${esc(r.dept)}</td><td>${esc(r.hr)}</td><td class="num">${esc(r.last)}</td><td>${esc(r.ent)}</td>
        <td><div class="rchoice" data-r="${r.id}">${["keep", "revoke", "escalate"].map((x) => `<button type="button" data-v="${x}" aria-pressed="${v === x}">${x[0].toUpperCase() + x.slice(1)}</button>`).join("")}</div>
        ${g ? `<div class="res" style="margin-top:6px"><span class="chip ${ok ? "good" : "bad"}">${ok ? "Correct" : "Answer: " + r.ans}</span> <span class="muted">${esc(r.why)}</span></div>` : ""}</td></tr>`; }).join("")}
      </tbody></table></div><div class="row"><button class="btn primary" id="rv-grade">${g ? "Re-grade" : "Submit decisions"}</button><span class="muted" style="font-size:.85rem">Score 9 or more to tick the review step.</span></div></section>`;
  }
  const reviewScore = () => C.review.filter((r) => st.review[r.id] === r.ans).length;
  const scoreChip = () => { const s = reviewScore(); return `<span class="chip ${s >= 9 ? "good" : "warn"}">${s}/12 correct</span>`; };

  function bindItem(it, locked) {
    const v = $("#view"); const doneBtn = $("#done-btn");
    const ta = (sel, bag) => { const t = $(sel); if (t) t.addEventListener("input", () => { st[bag][it.id] = t.value; save(); }); };
    ta("#feyn", "feyn"); ta("#notes", "notes"); ta("#reflect", "reflect");
    if (it.type === "lesson") {
      v.querySelectorAll('[data-widget="jwt"]').forEach(mountJWT);
      const qs = it.ref.quiz; const qz = runQuiz($("#quiz"), qs, (s) => {
        const prev = st.quiz[it.id]; const first = !prev;
        if (!prev || s > prev.s) st.quiz[it.id] = { s, t: qs.length };
        bump("quiz"); if (s === qs.length && !(prev && prev.perfect)) { st.quiz[it.id].perfect = 1; addXP(20, "Perfect quiz"); }
        save(); $("#q-retry").hidden = false; $("#q-check").hidden = true;
        if (s >= 2 && !isDone(it.id) && !locked) { doneBtn.disabled = false; toast(first ? "Nice. You can complete the lesson now." : "Passed."); }
        renderChrome();
      });
      $("#q-check").addEventListener("click", () => qz.check());
      $("#q-retry").addEventListener("click", () => V.item(it.id));
      doneBtn.addEventListener("click", () => { complete(it.id, 50); V.item(it.id); });
    } else if (it.type === "checkpoint") {
      const s = it.ref; const pool = []; s.lessons.forEach((l) => l.quiz.forEach((q) => pool.push(q)));
      const qs = pool.map((q) => [Math.random(), q]).sort((a, b) => a[0] - b[0]).slice(0, 8).map((x) => x[1]);
      $("#quiz").innerHTML = quizHTML(qs, "cq");
      const qz = runQuiz($("#quiz"), qs, (sc) => { const prev = st.quiz[it.id]; if (!prev || sc > prev.s) st.quiz[it.id] = { s: sc, t: 8 }; bump("quiz"); save();
        toast(sc >= 6 ? `<b>${sc}/8</b> Passed` : `<b>${sc}/8</b> Review the lessons marked wrong and try a new set`); if (sc >= 6 && !isDone(it.id) && !locked) doneBtn.disabled = false; $("#q-check").disabled = true; });
      $("#q-check").addEventListener("click", () => qz.check());
      $("#q-retry").addEventListener("click", () => V.item(it.id));
      doneBtn.addEventListener("click", () => { complete(it.id, 80); V.item(it.id); });
    } else {
      const chk = (st.checks[it.id] = st.checks[it.id] || {});
      const total = (it.type === "capstone" ? it.ref.milestones.length + it.ref.rubric.length : it.ref.steps.length + it.ref.deliverables.length);
      const allTicked = () => Object.values(chk).filter(Boolean).length >= total;
      v.querySelectorAll(".check input").forEach((cb) => cb.addEventListener("change", () => {
        if (it.ref.interactive === "review" && cb.dataset.k === "m2" && cb.checked && reviewScore() < 9) { cb.checked = false; toast("Submit the review with 9 or more correct first"); return; }
        chk[cb.dataset.k] = cb.checked; cb.closest(".check").classList.toggle("on", cb.checked); bump("task"); save();
        if (!isDone(it.id) && !locked) doneBtn.disabled = !allTicked();
      }));
      if (!isDone(it.id) && !locked) doneBtn.disabled = !allTicked();
      doneBtn.addEventListener("click", () => { if (!allTicked()) return; complete(it.id, it.type === "capstone" ? 300 : 120); if (it.type !== "capstone") V.item(it.id); else V.item(it.id); });
      v.querySelectorAll(".rchoice").forEach((g) => g.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; st.review[g.dataset.r] = b.dataset.v; g.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b)); save(); }));
      const rg = $("#rv-grade"); rg && rg.addEventListener("click", () => {
        if (C.review.some((r) => !st.review[r.id])) { toast("Decide on all 12 accounts first"); return; }
        const first = !st.reviewGraded; st.reviewGraded = true; bump("quiz"); const s = reviewScore();
        if (first && s >= 9) addXP(40, "Access review passed");
        save(); V.item(it.id); toast(`<b>${s}/12</b> ${s >= 9 ? "Solid review. Tick the step and write your plan." : "Read the explanations, change your answers and re-grade."}`);
      });
    }
  }

  /* ----- JWT decoder widget ----- */
  const b64u = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const SAMPLE = b64u({ alg: "RS256", typ: "JWT", kid: "lab-key-1" }) + "." + b64u({ iss: "https://idp.lumen-clinic.example/realms/lumen", sub: "8f2c1a7e-41b9-4c0e-9a61-2d0c5be0f3a1", aud: "patient-portal", exp: 1767225600, iat: 1767222000, nonce: "n-0S6_WzA2Mj", email: "ava.patel@lumen-clinic.example", groups: ["nurses", "portal-users"], amr: ["pwd", "hwk"] }) + ".c2lnbmF0dXJlLW5vdC12ZXJpZmllZC1pbi10aGlzLWRlbW8";
  function decodePart(p) { const s = p.replace(/-/g, "+").replace(/_/g, "/"); const pad = s + "===".slice((s.length + 3) % 4); const bin = atob(pad); const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0)); return JSON.parse(new TextDecoder().decode(bytes)); }
  const CLAIMS = { iss: "Issuer: who minted the token. Must equal your expected IdP exactly.", sub: "Subject: stable unique ID of the user at this issuer.", aud: "Audience: who the token is for. Must contain your client or API ID.", exp: "Expiry (Unix time). Reject if in the past.", iat: "Issued at (Unix time).", nbf: "Not before (Unix time).", nonce: "Replay protection. Must match the nonce your app sent.", email: "Custom/profile claim.", groups: "Custom claim for authorization. Keep it small.", amr: "Authentication methods used (pwd = password, hwk = hardware key, mfa…).", scp: "Scopes granted (access tokens).", scope: "Scopes granted (access tokens).", azp: "Authorized party: the client the token was issued to.", tid: "Tenant ID (Entra)." };
  function mountJWT(el) {
    el.innerHTML = `<div class="jwt"><div class="row"><b>JWT decoder</b><span class="spacer"></span><button class="btn sm" type="button" data-s>Load sample</button></div>
      <label class="f" for="jwt-in" style="font-weight:500">Paste a token (decoded locally, never sent anywhere)<textarea id="jwt-in" spellcheck="false"></textarea></label><div data-out></div></div>`;
    const ta = $("#jwt-in", el), out = $("[data-out]", el);
    const run = () => {
      const t = ta.value.trim(); if (!t) { out.innerHTML = ""; return; }
      const parts = t.split(".");
      if (parts.length !== 3) { out.innerHTML = `<span class="chip bad">A signed JWT has exactly 3 dot-separated parts; this has ${parts.length}.</span>`; return; }
      try {
        const h = decodePart(parts[0]), p = decodePart(parts[1]); const now = Date.now() / 1000;
        const checks = [];
        checks.push(h.alg && h.alg.toLowerCase() !== "none" ? ["good", `alg ${h.alg}`] : ["bad", "alg none: reject"]);
        if (p.exp) checks.push(p.exp > now ? ["good", "not expired"] : ["warn", "expired " + new Date(p.exp * 1000).toLocaleString()]);
        checks.push(p.aud ? ["accent", "aud present"] : ["warn", "no aud"]);
        checks.push(["warn", "signature not verified here"]);
        out.innerHTML = `<div class="tok"><span class="h">${esc(parts[0])}</span>.<span class="p">${esc(parts[1])}</span>.<span class="s">${esc(parts[2])}</span></div>
          <div class="row">${checks.map((c) => `<span class="chip ${c[0]}">${esc(c[1])}</span>`).join("")}</div>
          <div class="grid g2"><div class="stack" style="gap:6px;min-width:0"><span class="eyebrow" style="color:var(--s4)">Header</span><pre>${esc(JSON.stringify(h, null, 2))}</pre></div>
          <div class="stack" style="gap:6px;min-width:0"><span class="eyebrow" style="color:var(--s3)">Payload</span><pre>${esc(JSON.stringify(p, null, 2))}</pre></div></div>
          <div class="claims">${Object.keys(p).map((k) => `<div><code>${esc(k)}</code><span class="muted">${esc(CLAIMS[k] || "Custom claim.")}${["exp", "iat", "nbf"].includes(k) && typeof p[k] === "number" ? " → " + esc(new Date(p[k] * 1000).toLocaleString()) : ""}</span></div>`).join("")}</div>`;
      } catch (e) { out.innerHTML = `<span class="chip bad">Could not decode: the header or payload is not valid base64url JSON.</span>`; }
    };
    ta.addEventListener("input", run); $("[data-s]", el).addEventListener("click", () => { ta.value = SAMPLE; run(); });
    ta.value = SAMPLE; run();
  }

  /* ----- flashcards ----- */
  let deck = null;
  V.review = function () {
    const due = dueCards(); deck = { q: due.slice(), n: 0, total: due.length, again: 0 };
    const counts = [0, 0, 0, 0, 0, 0, 0]; cardsUnlocked().forEach((c) => { const s = st.cards[c.id]; counts[s ? s.box : 0]++; });
    let html = topbar("Flashcards", "Spaced repetition");
    html += `<div class="boxes" aria-label="Cards per box">${["New", "1 day", "2 days", "4 days", "8 days", "16 days", "32 days"].map((n, k) => `<span><b class="num">${counts[k]}</b>${n}</span>`).join("")}</div>`;
    html += `<div id="fcarea" class="stack" style="gap:16px"></div>
      <p class="muted" style="font-size:.88rem;text-align:center;margin:0">Keyboard: Space flips · 1 Again · 2 Good · 3 Easy. ${cardsUnlocked().length} of ${ALLCARDS.length} cards unlocked. Browse every term in the <a href="#glossary">Glossary</a>.</p>`;
    $("#view").innerHTML = html; showCard();
  };
  function showCard() {
    const area = $("#fcarea"); if (!area) return;
    if (!deck.q.length) {
      area.innerHTML = `<div class="card" style="text-align:center;padding:36px 20px;display:flex;flex-direction:column;gap:10px;align-items:center">${I.key.replace("<svg", '<svg width="44" height="44"')}<h2>${deck.total ? "Review complete" : cardsUnlocked().length ? "Nothing due right now" : "No cards yet"}</h2>
        <p class="muted" style="margin:0;max-width:46ch">${deck.total ? `You reviewed ${deck.total} card${deck.total === 1 ? "" : "s"}. Cards you got right come back later; the ones you missed come back tomorrow.` : cardsUnlocked().length ? "Come back tomorrow. Short daily reviews are what make this stick." : "Finish your first lesson to unlock its flashcards."}</p>
        <a class="btn primary" href="#today">Back to today</a></div>`;
      renderChrome(); return;
    }
    const c = deck.q[0], s = stageOf(c.stage), box = st.cards[c.id] ? st.cards[c.id].box : 0;
    area.innerHTML = `<div class="row" style="justify-content:center"><span class="chip num">${deck.total - deck.q.length + 1} of ${deck.total}</span><span class="chip" style="color:${COLORS[s.id]}">Stage ${s.n}</span><span class="chip">${box ? "Box " + box : "New"}</span></div>
      <div class="fc-stage"><div class="fc" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="face"><span class="eyebrow">Term</span><div class="big">${esc(c.f)}</div><span class="muted" style="font-size:.85rem">Say the answer out loud, then flip.</span></div>
      <div class="face back"><span class="eyebrow">Answer</span><div class="ans">${esc(c.b)}</div></div></div></div>
      <div class="row" style="justify-content:center" id="fc-btns"><button class="btn" id="fc-flip">Show answer</button></div>`;
    const flip = () => { $("#fc").classList.add("flipped"); $("#fc-btns").innerHTML = `<button class="btn" data-g="0" style="color:var(--bad)">Again</button><button class="btn primary" data-g="1">Good</button><button class="btn" data-g="2" style="color:var(--good)">Easy</button>`; $("#fc-btns").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => grade(+b.dataset.g))); };
    $("#fc").addEventListener("click", () => { if (!$("#fc").classList.contains("flipped")) flip(); });
    $("#fc-flip").addEventListener("click", flip);
    deck.flip = flip;
  }
  function grade(g) {
    const c = deck.q.shift(); const s = st.cards[c.id] || { box: 0 }; const t = today();
    if (!st.cards[c.id]) st.newToday.n++;
    if (g === 0) { s.box = 1; s.due = t; deck.q.push(c); deck.total++; }
    else { s.box = Math.min(6, (s.box || 0) + (g === 2 ? 2 : 1)); s.due = addDays(t, INTERVALS[s.box]); }
    st.cards[c.id] = s; bump("cards"); st.xp += 2; save(); showCard(); renderChrome();
  }
  document.addEventListener("keydown", (e) => {
    if (!deck || !$("#fc") || /input|textarea/i.test(e.target.tagName)) return;
    if (e.key === " ") { e.preventDefault(); if (!$("#fc").classList.contains("flipped")) deck.flip(); }
    if ($("#fc").classList.contains("flipped") && ["1", "2", "3"].includes(e.key)) grade(+e.key - 1);
  });

  /* ----- labs ----- */
  V.labs = function () {
    let html = topbar("Hands-on labs", "Build it to know it");
    html += `<p class="muted read" style="margin:0">Each lab is free or has a free tier. Never use real company data or production tenants. Ticked steps are saved on this device. Labs feed straight into the stage capstones.</p>`;
    html += `<div class="grid g2">${C.labs.map((l) => { const ch = st.labs[l.id] || {}; const n = l.steps.filter((_, k) => ch[k]).length; const s = STAGES[l.stage - 1];
      return `<section class="card stack" style="border-top:4px solid ${COLORS[s.id]}"><div class="row"><span class="eyebrow">Stage ${l.stage}</span><span class="spacer"></span><span class="chip ${n === l.steps.length ? "good" : ""}">${n}/${l.steps.length}</span></div>
        <h2>${esc(l.title)}</h2><p class="muted" style="margin:0">${esc(l.what)}</p><div class="row"><span class="chip">${esc(l.time)}</span><span class="chip">${esc(l.cost)}</span></div>
        <div>${l.steps.map((x, k) => `<label class="check ${ch[k] ? "on" : ""}"><input type="checkbox" data-lab="${l.id}" data-k="${k}" ${ch[k] ? "checked" : ""}><span>${/docker run|http:\/\/localhost|GET \/|POST \/|PATCH /.test(x) ? x.split(/(docker run.*$|http:\/\/localhost\S*)/).map((p, i) => i % 2 ? `<code>${esc(p)}</code>` : esc(p)).join("") : esc(x)}</span></label>`).join("")}</div>
        <a class="lnk" href="${esc(l.link)}" target="_blank" rel="noopener"><b>Official guide</b><small>${esc(new URL(l.link).hostname)}</small></a></section>`; }).join("")}</div>`;
    $("#view").innerHTML = html;
    $("#view").querySelectorAll("input[data-lab]").forEach((cb) => cb.addEventListener("change", () => { const b = (st.labs[cb.dataset.lab] = st.labs[cb.dataset.lab] || {}); b[cb.dataset.k] = cb.checked; cb.closest(".check").classList.toggle("on", cb.checked); if (cb.checked) { bump("lab"); st.xp += 5; } save(); renderChrome(); }));
  };

  /* ----- certs ----- */
  V.certs = function () {
    let html = topbar("Certification tracks", "Prep that maps to your lessons");
    html += `<p class="muted read" style="margin:0">Pick one track at a time. Each shows when you are ready (which stage to finish first), what the exam covers, a week-by-week plan, and the lessons to revise. Exam codes and objectives change, so always confirm on the vendor's page before booking.</p>`;
    html += `<div class="grid g2">${C.certs.map((c) => { const s = stageOf(c.after); const ready = stagePct(c.after) === 1; const mine = st.certs[c.id] || {};
      return `<section class="card stack"><div class="row"><span class="chip">${esc(c.level)}</span><span class="chip ${ready ? "good" : ""}">${ready ? "Ready to start" : "After Stage " + s.n}</span><span class="spacer"></span><span class="muted" style="font-size:.85rem">${esc(c.vendor)}</span></div>
        <h2>${esc(c.name)}</h2><div><span class="eyebrow">Covers</span><ul style="margin:.4em 0 0;padding-left:1.2em">${c.covers.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
        <div><span class="eyebrow">Study plan</span>${c.plan.map((x, k) => `<label class="check ${mine[k] ? "on" : ""}"><input type="checkbox" data-c="${c.id}" data-k="${k}" ${mine[k] ? "checked" : ""}><span>${esc(x)}</span></label>`).join("")}</div>
        <div><span class="eyebrow">Revise these lessons</span><div class="row" style="margin-top:6px;gap:6px">${c.lessons.map((id) => { const it = ITEMS[IDX[id]]; return `<a class="chip ${isDone(id) ? "good" : ""}" href="#item-${id}" style="text-decoration:none">${it.short} ${esc(it.title)}</a>`; }).join("")}</div></div>
        <label class="f" for="ex-${c.id}">Target exam date<input type="date" id="ex-${c.id}" data-exam="${c.id}" value="${esc(mine.exam || "")}"></label>
        <a class="lnk" href="${esc(c.link)}" target="_blank" rel="noopener"><b>Official certification page</b><small>${esc(new URL(c.link).hostname)}</small></a></section>`; }).join("")}</div>`;
    $("#view").innerHTML = html;
    $("#view").querySelectorAll("input[data-c]").forEach((cb) => cb.addEventListener("change", () => { const b = (st.certs[cb.dataset.c] = st.certs[cb.dataset.c] || {}); b[cb.dataset.k] = cb.checked; cb.closest(".check").classList.toggle("on", cb.checked); save(); }));
    $("#view").querySelectorAll("input[data-exam]").forEach((d) => d.addEventListener("change", () => { const b = (st.certs[d.dataset.exam] = st.certs[d.dataset.exam] || {}); b.exam = d.value; save(); toast("Exam date saved"); }));
  };

  /* ----- glossary ----- */
  V.glossary = function () {
    let html = topbar("Glossary", ALLCARDS.length + " terms");
    html += `<label class="f" for="gq">Search terms<input type="text" id="gq" placeholder="Try PKCE, SoD, LAPS, nonce…" autocomplete="off"></label><div id="gl" class="grid g2"></div>`;
    $("#view").innerHTML = html;
    const draw = () => { const q = $("#gq").value.toLowerCase().trim(); const list = ALLCARDS.filter((c) => !q || (c.f + " " + c.b).toLowerCase().includes(q));
      $("#gl").innerHTML = list.length ? list.map((c) => { const it = ITEMS[IDX[c.lesson]]; return `<div class="card" style="padding:14px;display:flex;flex-direction:column;gap:6px"><b style="font-family:var(--f-display)">${esc(c.f)}</b><span>${esc(c.b)}</span><a href="#item-${c.lesson}" class="muted" style="font-size:.8rem">Lesson ${it.short}: ${esc(it.title)}</a></div>`; }).join("") : `<p class="muted">No term matches “${esc(q)}”.</p>`; };
    $("#gq").addEventListener("input", draw); draw();
  };

  /* ----- plan & backup ----- */
  V.plan = function () {
    const p = pace();
    let html = topbar("Pace & backup", "Your schedule");
    html += `<section class="card stack"><h2>Daily pace</h2>${paceControls()}<p class="muted" id="pl-est" style="margin:0"></p></section>`;
    html += `<section class="card stack"><div class="row"><h2>Full schedule</h2><span class="spacer"></span><span class="chip">${p.sch.length} study days</span></div><div id="pl-sch" style="max-height:420px;overflow:auto;border:1px solid var(--line);border-radius:10px"></div></section>`;
    html += `<section class="card stack"><h2>Back up or move your progress</h2><p class="muted" style="margin:0">Progress is stored in this browser only. Copy the backup code and keep it somewhere safe, or paste it into the app on another device.</p>
      <div class="grid g2"><div class="stack"><label class="f" for="bk-out">Backup code<textarea id="bk-out" readonly class="mono" style="font-size:.75rem"></textarea></label><button class="btn" id="bk-copy">Copy backup code</button></div>
      <div class="stack"><label class="f" for="bk-in">Restore from a code<textarea id="bk-in" class="mono" style="font-size:.75rem" placeholder="Paste a backup code here"></textarea></label><button class="btn" id="bk-load">Restore progress</button></div></div></section>`;
    html += `<section class="card stack"><h2>Start over</h2><p class="muted" style="margin:0">Clears lessons, XP, flashcards, notes and check-ins on this device.</p><div class="row" id="rs"><button class="btn" id="rs-1" style="color:var(--bad)">Reset all progress</button></div></section>`;
    $("#view").innerHTML = html;
    const drawSch = () => { const sch = schedule(); $("#pl-est").textContent = `${sch.length} study days. Planned finish: ${fmt(sch[sch.length - 1].date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })}. Total course time about ${Math.round(TOTAL_MIN / 60)} hours.`;
      $("#pl-sch").innerHTML = `<table style="border-collapse:collapse;width:100%;font-size:.86rem">${sch.map((d, k) => `<tr style="border-bottom:1px solid var(--line)"><td class="num" style="padding:7px 10px;white-space:nowrap;vertical-align:top;color:var(--muted)">Day ${k + 1}<br>${fmt(d.date)}</td><td style="padding:7px 10px">${d.parts.map((pp) => { const it = ITEMS[IDX[pp.id]]; return `<a href="#item-${it.id}" style="display:block;color:var(--ink);text-decoration:none;${isDone(it.id) ? "opacity:.5;text-decoration:line-through" : ""}"><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${COLORS[it.stage]};margin-right:6px"></i>${esc(it.title)}${pp.of > 1 ? ` <span class="muted">(${pp.part}/${pp.of})</span>` : ""} <span class="muted">· ${pp.mins} min</span></a>`; }).join("")}</td></tr>`).join("")}</table>`; };
    drawSch(); bindPace(drawSch);
    let code = ""; try { code = btoa(unescape(encodeURIComponent(JSON.stringify(st)))); } catch (e) { }
    $("#bk-out").value = code;
    $("#bk-copy").addEventListener("click", () => { const t = $("#bk-out"); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => toast("Backup code copied"), () => { t.focus(); t.select(); toast("Selected. Press Ctrl+C or Cmd+C to copy."); }); });
    $("#bk-load").addEventListener("click", () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($("#bk-in").value.trim())))); if (!o || typeof o.done !== "object") throw 0; st = Object.assign(blank(), o); save(); renderChrome(); toast("Progress restored"); location.hash = "today"; } catch (e) { toast("That code is not a valid StoneIAM backup. Copy the whole code and try again."); } });
    $("#rs-1").addEventListener("click", () => { $("#rs").innerHTML = `<span>This cannot be undone.</span><button class="btn" id="rs-2" style="background:var(--bad);color:#fff;border-color:var(--bad)">Yes, erase everything</button><button class="btn" id="rs-x">Cancel</button>`;
      $("#rs-2").addEventListener("click", () => { st = blank(); save(); renderChrome(); toast("Progress reset"); location.hash = "today"; }); $("#rs-x").addEventListener("click", V.plan); });
  };

  /* ----- sources ----- */
  V.sources = function () {
    let html = topbar("Sources & further reading", "Cited, not copied");
    html += `<p class="muted read" style="margin:0">The lessons in this app are original writing. These are the roadmap sources you started from, plus the primary standards worth reading as you go deeper.</p>`;
    html += `<section class="stack"><h2>Your roadmap sources</h2><div class="grid g2">${C.sources.map((s) => `<a class="lnk" href="${esc(s.u)}" target="_blank" rel="noopener"><b>${esc(s.t)}</b><small>${esc(s.d)} · ${esc(new URL(s.u).hostname.replace("www.", ""))}</small></a>`).join("")}</div></section>`;
    html += `<section class="stack"><h2>Standards and specifications</h2><div class="grid g3">${C.standards.map((s) => `<a class="lnk" href="${esc(s.u)}" target="_blank" rel="noopener"><b>${esc(s.t)}</b><small>${esc(new URL(s.u).hostname)}</small></a>`).join("")}</div></section>`;
    $("#view").innerHTML = html;
  };

  /* ---------------- router ---------------- */
  function route() {
    deck = null;
    const h = location.hash.slice(1) || "today";
    renderChrome();
    if (h.startsWith("item-")) V.item(h.slice(5));
    else if (h.startsWith("stage-")) V.stage(h.slice(6));
    else if (V[h]) V[h]();
    else V.today();
    const v = $("#view"); animateBars(v);
    if (!h.startsWith("item-")) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);
  route();
})();
