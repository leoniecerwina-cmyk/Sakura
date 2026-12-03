/* =====================================================================
   Sakura & Jade – Alltag & Lernen
   1) Schwachstellen-Liste (Study Hub → Tests)
   2) Tagesabschluss am Abend (Startseite)
   3) Gedanken-Parkplatz im Fokus-Timer
   4) Sparziele (Ausgaben)
   Komplett offline.
   ===================================================================== */

/* =====================  1) SCHWACHSTELLEN  ===================== */
function weakList(mod, n = 5) {
  ensurePlus(); const st = {};
  S.tests.forEach(t => (t.items || []).forEach(x => { const k = x.s + ':' + x.r, o = st[k] || (st[k] = { w: 0, n: 0 }); o.n++; if (+x.v < 1) o.w += 1 - (+x.v || 0); }));
  const out = [], why = (laps, w) => [laps ? `${laps}× vergessen` : '', w ? `${fmtNum(w)}× im Test falsch` : ''].filter(Boolean).join(' · ');
  S.cards.filter(c => !mod || c.moduleId === mod).forEach(c => {
    const s = st['c:' + c.id] || { w: 0, n: 0 }, score = (c.lapses || 0) * 2 + Math.max(0, 2.5 - (c.ease || 2.5)) * 4 + s.w * 1.5;
    if (score >= 1.5) out.push({ key: 'c:' + c.id, ico: '🃏', title: c.front, mod: c.moduleId, score, why: why(c.lapses, s.w) || 'oft „schwer“ bewertet' });
  });
  S.questions.filter(q => !mod || q.moduleId === mod).forEach(q => {
    const s = st['q:' + q.id]; if (!s || !s.w) return;
    const score = s.w * 1.5 + (s.w / s.n >= .5 ? 1 : 0);
    if (score >= 1.5) out.push({ key: 'q:' + q.id, ico: q.type === 'mc' ? '🔘' : q.type === 'tf' ? '⚖️' : '🧮', title: q.q, mod: q.moduleId, score, why: why(0, s.w) });
  });
  return out.sort((a, b) => b.score - a.score).slice(0, n);
}
function weakCard() {
  const list = weakList(testCfg.mod), m = modById(testCfg.mod);
  if (!list.length) return (S.tests || []).length ? `<div class="card flat"><h4>🎯 Schwachstellen${m ? ' · ' + esc(m.name) : ''}</h4><p class="xs muted mt">Gerade keine – alles sitzt. 🌸 Sobald Karten vergessen oder Testfragen falsch beantwortet werden, erscheinen sie hier.</p></div>` : '';
  return `<div class="card accent-pink"><div class="row between wrap"><h3>🎯 Deine Schwachstellen${m ? ' · ' + esc(m.name) : ''}</h3><button class="btn btn-pink btn-sm" data-act="weak-train">Gezielt üben (${list.length})</button></div>
    <p class="xs muted" style="margin:4px 0 10px">Aus vergessenen Karten und falschen Testantworten. Gezielt üben startet einen Test nur mit diesen Fragen.</p>
    <div class="stack">${list.map((x, i) => `<div class="item"><span class="b muted" style="width:16px">${i + 1}</span><span>${x.ico}</span><div class="t"><b>${esc(x.title.length > 120 ? x.title.slice(0, 120) + ' …' : x.title)}</b><div class="row wrap" style="gap:4px;margin-top:3px">${testCfg.mod ? '' : modChip(x.mod)}<span class="chip c-pink">${esc(x.why)}</span></div></div></div>`).join('')}</div></div>`;
}
A['weak-train'] = () => { const list = weakList(testCfg.mod); if (!list.length) return; startQuiz({ mod: testCfg.mod, n: list.length, types: { mc: 1, tf: 1, input: 1, open: 1 }, time: 0, only: new Set(list.map(x => x.key)) }); };
{
  const t0 = UNI_EXTRA.tests;
  UNI_EXTRA.tests = () => { const h = t0(); if (quiz) return h; const w = weakCard(); if (!w) return h; const i = h.indexOf('<h3>📊 Verlauf'), j = i < 0 ? -1 : h.lastIndexOf('<div class="grid g2">', i); return j < 0 ? h + w : h.slice(0, j) + w + h.slice(j); };
}

/* =====================  2) TAGESABSCHLUSS  ===================== */
DASH_WIDGETS.push(['dayclose', '🌙 Tagesabschluss (abends)']);
const dayClosed = (d = today()) => !!(S.dayClose && S.dayClose[d]);
function dayCloseDash() {
  if (new Date().getHours() < 18 || dayClosed()) return '';
  return `<div class="card hero accent-gold row between wrap"><div><h3>🌙 Tagesabschluss</h3><p class="xs muted">1 Minute: kurzer Rückblick, Stimmung und 3 Punkte für morgen.</p></div><button class="btn btn-gold" data-act="dayclose-open">Tag abschließen</button></div>`;
}
{ const md0 = moodDash; moodDash = () => { const h = md0(); return dayClosed() ? h : h.replace(/<\/div>$/, `<button class="link xs" style="margin-top:8px" data-act="dayclose-open">🌙 Tag abschließen →</button></div>`); }; }
A['dayclose-open'] = () => {
  const t = today(), tm = addKey(t, 1), mins = Math.round(secOn(t) / 60), goal = S.settings.studyGoalMin, due = dueCards().length;
  const pages = typeof readPagesOn === 'function' ? readPagesOn(t) : 0, eps = typeof readEpsOn === 'function' ? readEpsOn(t) : 0;
  const trainH = S.habits.find(h => h.id === 'h-train'), trained = trainH ? habitDone(t, trainH) : false;
  const doneT = S.tasks.filter(x => x.doneAt && dkey(new Date(x.doneAt)) === t).length, cur = (S.moods || {})[t] || {};
  const already = S.tasks.filter(x => x.due === tm && !isDoneStatus(x.status) && x.fromClose).map(x => x.title);
  const chip = (ok, txt) => `<span class="chip ${ok ? 'c-jade' : 'c-gray'}">${txt}</span>`;
  openModal({
    title: '🌙 Tagesabschluss', okText: 'Abschließen',
    body: `<h4>Dein Tag</h4><div class="row wrap mt" style="gap:6px">
        ${chip(mins >= goal, `⏱️ ${mins}/${goal} Min gelernt`)}${chip(trained, trained ? '🥋 Training ✓' : '🥋 kein Training')}${chip(doneT > 0, `✅ ${doneT} Aufgabe${doneT === 1 ? '' : 'n'} erledigt`)}${pages || eps ? chip(true, `📖 ${pages ? pages + ' Seiten' : ''}${pages && eps ? ' · ' : ''}${eps ? eps + ' Folgen' : ''}`) : ''}${due ? `<button type="button" class="chip c-gold" data-act="dayclose-cards">🃏 ${due} Karten fällig – kurz wiederholen?</button>` : chip(true, '🃏 keine Karten fällig')}</div>
      <h4 class="mt2">Wie war dein Tag?</h4>
      <div class="mood-pick">${MOODS.map(([e, l], i) => `<label title="${l}"><input type="radio" name="mood" value="${i + 1}" ${cur.m === i + 1 ? 'checked' : ''}><span>${e}</span></label>`).join('')}</div>
      <input type="text" name="mtext" class="mood-txt" maxlength="140" placeholder="Ein Satz zum Tag (optional)" value="${esc(cur.t || '')}">
      <h4 class="mt2">3 Punkte für morgen</h4>
      <p class="xs muted">Landen als Aufgaben mit Fälligkeit morgen – und morgen früh in deinem Tagesplan.</p>
      <div class="stack mt" style="gap:6px">${[0, 1, 2].map(i => `<input type="text" name="p${i}" maxlength="120" placeholder="${['z. B. Kapitel 3 Statistik', 'z. B. Wushu: Sprünge üben', 'z. B. Mama anrufen'][i]}" value="${esc(already[i] || '')}" ${already[i] ? 'disabled' : ''}>`).join('')}</div>
      <label class="f mt">Bereich</label><select name="area">${Object.entries(AREAS).map(([k, l]) => `<option value="${k}" ${k === 'privat' ? 'selected' : ''}>${l}</option>`).join('')}</select>`,
    onOk: f => {
      const m = f.querySelector('input[name=mood]:checked'); S.moods = S.moods || {};
      if (m) S.moods[t] = { ...(S.moods[t] || {}), m: +m.value, t: f.mtext.value.trim().slice(0, 140) };
      let n = 0, now = Date.now();
      [0, 1, 2].forEach(i => { const el = f['p' + i]; const v = el.disabled ? '' : el.value.trim(); if (!v) return; S.tasks.push({ id: uid(), title: v, area: f.area.value, status: S.statuses[0], tags: [], due: tm, moduleId: null, prio: 'mittel', fromClose: true, created: now, u: now }); n++; });
      S.dayClose = S.dayClose || {}; S.dayClose[t] = { at: now, n }; save(); render();
      toast(`Gute Nacht 🌙${n ? ` – ${n} Punkt${n === 1 ? '' : 'e'} für morgen gespeichert` : ''}`, 4000);
    }
  });
};
A['dayclose-cards'] = () => { closeModal(); A['review-start']({}); };

/* =====================  3) GEDANKEN-PARKPLATZ  ===================== */
// Während einer Fokus-Session Gedanken kurz notieren – nach der Session werden sie zu Aufgaben.
const inSession = () => S.timer.phase === 'focus' && (!!S.timer.startedAt || tElapsed() > 0);
function parkHTML(size) {
  if (!inSession()) return '';
  const list = S.parked || [];
  return `<div class="park ${size === 'sm' ? 'sm' : ''}"><div class="row" style="gap:6px"><input type="text" id="park-in" maxlength="140" placeholder="💭 Gedanke parken … (Enter)" aria-label="Gedanken parken"><button class="btn btn-ghost btn-sm" data-act="park-add" aria-label="Parken">＋</button></div>
    ${list.length ? `<div class="row wrap" style="gap:4px;margin-top:6px">${list.map(p => `<span class="chip c-gray">💭 ${esc(p.text)} <button class="link" data-act="park-del" data-id="${p.id}" aria-label="Entfernen">✕</button></span>`).join('')}</div><div class="xs faint" style="margin-top:4px">Wird nach der Session zu Aufgaben.</div>` : ''}</div>`;
}
A['park-add'] = () => {
  const el = $('#park-in'); if (!el) return; const v = el.value.trim(); if (!v) { el.focus(); return; }
  S.parked = S.parked || []; S.parked.push({ id: uid(), text: v.slice(0, 140), ts: Date.now() }); save(); render();
  const n = $('#park-in'); if (n) n.focus(); toast('💭 Geparkt – weiter geht’s', 1500);
};
A['park-del'] = d => { S.parked = (S.parked || []).filter(p => p.id !== d.id); save(); render(); };
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'park-in') { e.preventDefault(); A['park-add'](); } });
function flushParked() {
  const list = S.parked || []; if (!list.length) return;
  const now = Date.now(); list.forEach(p => S.tasks.push({ id: uid(), title: p.text, area: 'privat', status: S.statuses[0], tags: [], due: '', moduleId: null, prio: 'mittel', created: now, u: now }));
  S.parked = []; save(); setTimeout(() => toast(`💭 ${list.length} geparkte${list.length === 1 ? 'r Gedanke ist' : ' Gedanken sind'} jetzt in deinen Aufgaben`, 4500), 400);
}
{
  const tb = timerBlock; timerBlock = size => tb(size) + parkHTML(size);
  const end = fn => (...a) => { const wasFocus = S.timer.phase === 'focus'; const r = fn(...a); if (wasFocus) { flushParked(); if (current === 'focus' || current === 'today') render(); } return r; };
  tDone = end(tDone); tReset = end(tReset); tComplete = end(tComplete);
}

/* =====================  4) SPARZIELE  ===================== */
const SAVE_EMOJI = ['🐷', '🥋', '💻', '✈️', '🎓', '📱', '🎁', '🏠', '🚲', '🎧'];
const savedOf = g => (g.log || []).reduce((a, x) => a + (+x.a || 0), 0);
function monthsLeft(dl) { const d = diffDays(today(), dl); return Math.max(1, Math.ceil(d / 30.4)); }
function savingsCard() {
  const list = S.savings || [], open = list.filter(g => savedOf(g) < g.target), done = list.filter(g => savedOf(g) >= g.target);
  const row = g => {
    const s = savedOf(g), pct = g.target ? Math.round(100 * s / g.target) : 0, left = Math.max(0, g.target - s);
    const plan = g.deadline && left > 0 ? (diffDays(today(), g.deadline) >= 0 ? `noch ${fmtEur(left)} bis ${fmtShort(g.deadline)} → ca. <b>${fmtEur(Math.ceil(left / monthsLeft(g.deadline)))}</b> pro Monat` : `<span class="pink-t">Zieldatum vorbei – noch ${fmtEur(left)}</span>`) : left > 0 ? `noch ${fmtEur(left)}` : '🎉 Ziel erreicht!';
    return `<div class="item" style="align-items:flex-start"><span style="font-size:24px">${esc(g.emoji || '🐷')}</span><div class="t"><div class="row between"><b>${esc(g.name)}</b><span class="sm b">${fmtEur(s)} / ${fmtEur(g.target)}</span></div>
      <div style="margin:6px 0 3px">${bar(pct, pct >= 100 ? '' : 'gold')}</div><div class="xs muted">${plan}</div></div>
      <div class="col" style="gap:4px">${s < g.target ? `<button class="btn btn-jade btn-sm" data-act="save-add" data-id="${g.id}">+ Einzahlen</button>` : ''}<button class="btn btn-ghost btn-sm" data-act="save-edit" data-id="${g.id}" aria-label="Bearbeiten">✎</button></div></div>`;
  };
  return `<div class="card"><div class="row between wrap"><h3>🐷 Sparziele</h3><button class="btn btn-jade btn-sm" data-act="save-new">+ Ziel</button></div>
    <p class="xs muted" style="margin:4px 0 10px">Zurückgelegtes Geld – getrennt von deinen Ausgaben.</p>
    <div class="stack">${open.length ? open.map(row).join('') : '<div class="empty">Noch kein Sparziel. Zum Beispiel „Wushu-Wettkampf 150 €“ oder „Neuer Laptop“.</div>'}</div>
    ${done.length ? `<details class="mt"><summary class="xs muted" style="cursor:pointer">🎉 Erreicht (${done.length})</summary><div class="stack mt">${done.map(row).join('')}</div></details>` : ''}</div>`;
}
{ const ex0 = VIEWS.expenses.render; VIEWS.expenses.render = function () { return ex0.call(this) + `<div style="margin-top:16px">${savingsCard()}</div>`; }; }
A['save-new'] = () => openSaveForm(null);
A['save-edit'] = d => openSaveForm(d.id);
function openSaveForm(id) {
  S.savings = S.savings || [];
  const g = id ? S.savings.find(x => x.id === id) : { name: '', target: 0, emoji: '🐷', deadline: '', log: [] }; if (!g) return;
  openModal({
    title: id ? 'Sparziel bearbeiten' : '🐷 Neues Sparziel', danger: id ? 'Löschen' : null,
    onDanger: () => setTimeout(() => confirmBox(`Sparziel „${g.name}“ löschen?`, 'Löschen', () => { S.savings = S.savings.filter(x => x.id !== id); save(); render(); }), 0),
    body: `<div class="form-grid">
      <div class="full"><label class="f">Wofür sparst du?</label><input type="text" name="name" value="${esc(g.name)}" maxlength="60" required autofocus placeholder="z. B. Wushu-Wettkampf"></div>
      <div><label class="f">Zielbetrag (€)</label><input type="text" inputmode="decimal" name="target" value="${eurInput(g.target)}" placeholder="150,00"></div>
      <div><label class="f">Bis wann? (optional)</label><input type="date" name="deadline" value="${esc(g.deadline || '')}"></div>
      ${id ? '' : `<div><label class="f">Schon gespart (€)</label><input type="text" inputmode="decimal" name="start" placeholder="0,00"></div>`}
      <div class="full"><label class="f">Symbol</label><div class="row wrap" style="gap:6px">${SAVE_EMOJI.map(e => `<label style="cursor:pointer"><input type="radio" name="emoji" value="${e}" ${g.emoji === e ? 'checked' : ''} style="display:none"><span class="swatch emo">${e}</span></label>`).join('')}</div></div></div>
      <style>input[name=emoji]:checked+.swatch{border-color:var(--text)!important;background:var(--jade-soft)}</style>`,
    onOk: f => {
      const name = f.name.value.trim(), target = parseEur(f.target.value);
      if (!name || !(target > 0)) { toast('Bitte Name und Zielbetrag angeben.'); return false; }
      const vals = { name, target, deadline: f.deadline.value, emoji: (f.querySelector('input[name=emoji]:checked') || {}).value || '🐷', u: Date.now() };
      if (id) Object.assign(g, vals);
      else { const st = parseEur(f.start.value); S.savings.push({ id: 'sv-' + uid(), ...vals, log: st > 0 ? [{ d: today(), a: st }] : [] }); }
      save(); render();
    }
  });
}
A['save-add'] = d => {
  const g = (S.savings || []).find(x => x.id === d.id); if (!g) return;
  openModal({
    title: `${esc(g.emoji || '🐷')} ${esc(g.name)}`, okText: 'Buchen',
    body: `<div class="form-grid"><div><label class="f">Betrag (€)</label><input type="text" inputmode="decimal" name="amt" placeholder="25,00" autofocus></div>
      <div><label class="f">Art</label><select name="dir"><option value="1">➕ Einzahlen</option><option value="-1">➖ Entnehmen</option></select></div></div>
      ${(g.log || []).length ? `<h4 class="mt2">Verlauf</h4><div class="stack mt" style="max-height:160px;overflow:auto">${g.log.slice().reverse().slice(0, 12).map(x => `<div class="item"><span class="timeline-time">${fmtShort(x.d)}</span><span class="t ${x.a < 0 ? 'pink-t' : 'jade-t'} b">${x.a < 0 ? '−' : '+'}${fmtEur(Math.abs(x.a))}</span></div>`).join('')}</div>` : ''}`,
    onOk: f => {
      const a = parseEur(f.amt.value); if (!(a > 0)) { toast('Bitte einen Betrag eingeben.'); return false; }
      const before = savedOf(g); g.log = g.log || []; g.log.push({ d: today(), a: a * +f.dir.value }); g.u = Date.now(); save(); render();
      if (before < g.target && savedOf(g) >= g.target) { petals(innerWidth / 2, innerHeight / 3, 40); toast(`🎉 Sparziel „${g.name}“ erreicht!`, 5000); }
      else toast(`${+f.dir.value > 0 ? '+' : '−'}${fmtEur(a)} · ${fmtEur(savedOf(g))} von ${fmtEur(g.target)}`);
    }
  });
};
