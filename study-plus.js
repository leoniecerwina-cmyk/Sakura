/* =====================================================================
   Sakura & Jade – Study-Erweiterung
   1) Karteikarten erzeugen lassen (aus Notizen/Text oder per KI-Chat-Import)
   2) Probetests & Probeaufgaben (Multiple Choice, Wahr/Falsch, Eingabe, offene Aufgaben)
   3) Lerngarten 🌸 mit Haustier – wächst nur, wenn du lernst
   Alles läuft offline und lokal; diese Datei wird nach app.js geladen.
   ===================================================================== */

/* ---------- Hilfsfunktionen ---------- */
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
const normTxt = s => String(s || '').toLowerCase().replace(/[„“"'`´.,;:!?()[\]{}•*_]/g, ' ').replace(/\s+/g, ' ').trim();
const multi = s => esc(s).replace(/\n/g, '<br>');
function similarity(a, b) {
  a = normTxt(a); b = normTxt(b); if (!a || !b) return 0; if (a === b) return 1;
  const m = a.length, n = b.length; if (Math.abs(m - n) / Math.max(m, n) > .6) return 0;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return 1 - prev[n] / Math.max(m, n);
}
function ensurePlus() { if (!S.questions) S.questions = []; if (!S.tests) S.tests = []; if (!S.reviewLog) S.reviewLog = {}; }
const modCards = id => S.cards.filter(c => !id || c.moduleId === id);
const modQs = id => { ensurePlus(); return S.questions.filter(q => !id || q.moduleId === id); };
const dueOf = id => dueCards().filter(c => !id || c.moduleId === id);
const newCard = (modId, front, back) => ({ id: uid(), moduleId: modId || null, front, back, due: today(), interval: 0, ease: 2.5, reps: 0, lapses: 0, u: Date.now() });
function floatEmoji(el, emo, n = 5) {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = el ? el.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0 };
  for (let i = 0; i < n; i++) {
    const e = document.createElement('i'); e.className = 'float-emo'; e.textContent = emo;
    e.style.left = (r.left + r.width / 2 - 11 + (Math.random() * 60 - 30)) + 'px'; e.style.top = (r.top + Math.random() * 20) + 'px'; e.style.animationDelay = (i * 90) + 'ms';
    document.body.appendChild(e); setTimeout(() => e.remove(), 1400);
  }
}

/* ---------- Study-Hub: neue Tabs ---------- */
UNI_TABS.push(['tests', '🎯', 'Tests & Aufgaben'], ['garden', '🌱', 'Lerngarten']);
const UNI_EXTRA = { cards: uniCardsPlus, tests: uniTests, garden: uniGarden };
function uniTabBadge(k) {
  if (k === 'tests' && quiz && !quiz.result) return ' <span class="chip c-pink">läuft</span>';
  if (k === 'garden') return ` <span class="chip c-gold">${coins()} 🪙</span>`;
  return '';
}
DASH_WIDGETS.unshift(['garden', '🌱 Lerngarten & Haustier']);

/* Modul-Karten: Karten, Aufgaben, Testschnitt */
function modPlusInfo(m) {
  ensurePlus();
  const nc = modCards(m.id).length, nd = dueOf(m.id).length, nq = modQs(m.id).length, ts = S.tests.filter(t => t.mod === m.id).slice(-5);
  const avg = ts.length ? Math.round(ts.reduce((a, t) => a + t.pct, 0) / ts.length) : null;
  return `<div class="row wrap" style="gap:4px;margin-top:10px"><span class="chip c-gray">🃏 ${nc} Karten${nd ? ` · <b>${nd} fällig</b>` : ''}</span><span class="chip c-gray">📝 ${nq} Aufgaben</span>${avg !== null ? `<span class="chip ${avg >= 80 ? 'c-jade' : avg >= 50 ? 'c-gold' : 'c-pink'}">🎯 Ø ${avg} % (Note ${gradeOf(avg)})</span>` : ''}</div>`;
}
function modPlusBtns(m) {
  const nd = dueOf(m.id).length;
  return `${nd ? `<button class="btn btn-gold btn-sm" data-act="review-start" data-mod="${m.id}">🃏 ${nd} lernen</button>` : ''}<button class="btn btn-ghost btn-sm" data-act="quiz-mod" data-id="${m.id}">🎯 Test</button><button class="btn btn-ghost btn-sm" data-act="card-gen" data-mod="${m.id}">✨ Karten</button>`;
}

/* =====================  KARTEIKARTEN (pro Modul)  ===================== */
let cardMod = '', cardQ = '';
function uniCardsPlus() {
  if (review) return reviewHTML();
  if (cardMod && !modById(cardMod)) cardMod = '';
  const t = today(), due = dueOf(cardMod), qn = normTxt(cardQ);
  const list = S.cards.filter(c => (!cardMod || c.moduleId === cardMod) && (!qn || normTxt(c.front + ' ' + c.back).includes(qn))).sort((a, b) => a.due.localeCompare(b.due));
  const mods = S.modules.map(m => ({ m, n: modCards(m.id).length, d: dueOf(m.id).length }));
  const loose = S.cards.filter(c => !c.moduleId || !modById(c.moduleId)).length;
  return `<div class="card hero accent-l row between wrap">
      <div><h3>🃏 Heute fällig${cardMod ? ' in ' + esc(modById(cardMod).name) : ''}: ${due.length}</h3><p class="sm muted">${list.length} Karten${cardMod ? ' im Modul' : ' gesamt'} · Schwere Karten kommen früher wieder.</p></div>
      <div class="row wrap"><button class="btn btn-gold" data-act="review-start" data-mod="${cardMod}" ${due.length ? '' : 'disabled style="opacity:.5"'}>Wiederholung starten</button><button class="btn btn-pink" data-act="card-gen" data-mod="${cardMod}">✨ Karten erzeugen</button><button class="btn btn-jade" data-act="card-new">+ Karte</button></div></div>
    ${mods.length ? `<div class="row wrap" style="gap:6px"><button class="chip ${!cardMod ? 'c-jade' : 'c-gray'}" data-act="card-filter" data-mod="">Alle (${S.cards.length})</button>${mods.map(({ m, n, d }) => `<button class="chip ${cardMod === m.id ? 'c-jade' : 'c-gray'}" data-act="card-filter" data-mod="${m.id}"><span style="width:8px;height:8px;border-radius:50%;background:${m.color};display:inline-block"></span>${esc(m.name)} · ${n}${d ? ` <b class="gold-t">(${d} fällig)</b>` : ''}</button>`).join('')}${loose ? `<span class="chip c-gray">Ohne Modul · ${loose}</span>` : ''}</div>` : ''}
    <input type="search" id="card-search" placeholder="🔍 Karten durchsuchen …" value="${esc(cardQ)}" data-input="card-search" aria-label="Karten durchsuchen">
    <div class="stack">${list.length ? list.map(c => {
      const dd = diffDays(t, c.due);
      return `<div class="item"><div class="t"><b>${esc(c.front)}</b><div class="xs muted" style="margin-top:2px">${esc(c.back.length > 110 ? c.back.slice(0, 110) + ' …' : c.back)}</div><div class="row wrap" style="gap:4px;margin-top:4px">${modChip(c.moduleId)}<span class="chip ${dd <= 0 ? 'c-gold' : 'c-gray'}">${dd <= 0 ? 'fällig' : 'in ' + dd + ' T'}</span>${c.lapses ? `<span class="chip c-pink">${c.lapses}× vergessen</span>` : ''}</div></div><button class="btn btn-ghost btn-sm" data-act="card-edit" data-id="${c.id}" aria-label="Bearbeiten">✎</button></div>`;
    }).join('') : `<div class="card empty">${cardQ ? 'Keine Treffer.' : 'Noch keine Karten. Tippe auf „✨ Karten erzeugen“ – die App macht aus deinen Notizen und Skripten automatisch Karten.'}</div>`}</div>`;
}
A['card-filter'] = d => { cardMod = d.mod || ''; render(); };
A['card-search'] = (d, el) => { cardQ = el.value; const pos = el.selectionStart; render(); const n = $('#card-search'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { } } };
A['review-start'] = d => {
  const q = shuffle(dueOf((d && d.mod) || '').map(c => c.id));
  if (!q.length) { toast('Heute ist nichts fällig 🌸'); return; }
  review = { queue: q, show: false, total: q.length, done: 0 }; uniTab = 'cards'; if (current !== 'uni') go('uni', { top: true }); else render();
};
{ // jede bewertete Karte zählt für Garten & Tagesquests
  const grade0 = A['review-grade'];
  A['review-grade'] = (d, el, e) => { if (review && review.queue.length) { ensurePlus(); const k = today(); S.reviewLog[k] = (S.reviewLog[k] || 0) + 1; } grade0(d, el, e); };
}

/* ---------- Karten automatisch erzeugen ---------- */
let genItems = [];
const SKIP_TERMS = /^(datum|thema|termin|abgabe|gruppe|umfang|ziel|fazit|hinweis|tipp|beispiel|beispiele|quelle|quellen|seite|kapitel|uhrzeit|raum|dozent|dozentin|erlaubte hilfsmittel)$/i;
function genFromText(text) {
  const out = [], lines = String(text || '').split(/\r?\n/);
  const clean = s => s.replace(/\*\*/g, '').replace(/^\s*#+\s*/, '').replace(/^\s*(?:[-*•]|\d+[.)])\s+(?:\[[ xX]\]\s*)?/, '').trim();
  const push = (front, back) => {
    front = front.trim(); back = back.trim(); if (front.length < 3 || back.length < 2) return;
    if (out.some(o => o.kind === 'card' && normTxt(o.front) === normTxt(front))) return;
    out.push({ kind: 'card', front, back });
  };
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]; if (!raw.trim()) continue;
    if (raw.includes('|')) { parseImport(raw).forEach(o => out.push(o)); continue; }
    // Überschrift + Stichpunkte → Aufzählungskarte
    const h = raw.match(/^\s*#{1,4}\s+(.+)/);
    if (h) {
      const items = []; let j = i + 1;
      while (j < lines.length && (/^\s*(?:[-*•]|\d+[.)])\s+/.test(lines[j]) || !lines[j].trim())) { const it = clean(lines[j]); if (it && it.length > 1) items.push(it); j++; }
      if (items.length >= 2 && items.length <= 12) push(`Nenne die Punkte zu „${clean(h[1])}“ (${items.length})`, items.map(x => '• ' + x).join('\n'));
      continue;
    }
    const l = clean(raw); let m;
    // Frage? → Antwort in der nächsten Zeile
    if (/\?\s*$/.test(l) && l.length > 8) {
      let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
      if (j < lines.length && !/\?\s*$/.test(lines[j]) && !/^\s*#/.test(lines[j])) { push(l, clean(lines[j])); i = j; }
      continue;
    }
    // **Begriff** im Satz
    const bold = raw.match(/\*\*(.{2,50}?)\*\*/);
    // Begriff: Erklärung  /  Begriff – Erklärung
    if ((m = l.match(/^(.{2,60}?)\s*(?::|–|—|\s-\s|=>|->)\s+(.{3,})$/))) {
      const term = m[1].trim();
      if (term.split(/\s+/).length <= 7 && !SKIP_TERMS.test(term)) { push(`Was versteht man unter „${term}“?`, m[2]); continue; }
    }
    // Formel: U = R · I
    if ((m = l.match(/^([^=]{1,20}?)\s*=\s*(.{1,80})$/)) && !/\s(ist|sind)\s/.test(l)) { push(`Formel: ${m[1].trim()} = ?`, l); continue; }
    if (bold && l.length > bold[1].length + 12) { push(`Erkläre „${bold[1].trim()}“.`, l); continue; }
    // Definitionssätze: „X ist …“, „X bezeichnet …“
    l.replace(/([.!])\s+/g, '$1\n').split('\n').forEach(sen => {
      const d = sen.match(/^(.{2,50}?)\s+(ist|sind|bezeichnet|beschreibt|bedeutet|misst|regelt)\s+(.{6,})$/i);
      if (!d || d[1].split(/\s+/).length > 6) return;
      const subj = d[1].trim(), v = d[2].toLowerCase();
      push(v === 'ist' || v === 'sind' ? `Was ${v} ${subj}?` : `Was ${v} ${subj}?`, sen.trim());
    });
  }
  return out;
}
function parseImport(text) {
  const out = [], nl = s => String(s || '').replace(/\\n/g, '\n').replace(/<br\s*\/?>/gi, '\n').trim();
  String(text || '').split(/\r?\n/).forEach(raw => {
    let l = raw.trim(); if (!l || /^```/.test(l) || !l.includes('|')) return;
    l = l.replace(/^(?:[-*•]|\d+[.)])\s+/, '');
    if (/^\|.*\|$/.test(l)) l = l.slice(1, -1);
    if (/^[\s|:-]+$/.test(l)) return;
    const p = l.split('|').map(x => x.trim().replace(/^\*\*|\*\*$/g, '')), tag = p[0].toUpperCase().replace(/[^A-ZÄÖÜ]/g, '');
    if (tag === 'MC' && p.length >= 4 && p[1] && p[2]) out.push({ kind: 'q', type: 'mc', q: nl(p[1]), a: nl(p[2]), wrong: p.slice(3).filter(Boolean).map(nl).slice(0, 5) });
    else if (['WF', 'TF', 'WAHRFALSCH', 'RF'].includes(tag) && p.length >= 3 && p[1]) out.push({ kind: 'q', type: 'tf', q: nl(p[1]), a: /^(w|t|j|r|y)/i.test(p[2]) ? 'wahr' : 'falsch', explain: nl(p.slice(3).join(' | ')) });
    else if (['AUFGABE', 'OFFEN', 'TASK'].includes(tag) && p.length >= 3 && p[1] && p[2]) out.push({ kind: 'q', type: 'open', q: nl(p[1]), a: nl(p.slice(2).join(' | ')) });
    else if (['KARTE', 'CARD', 'K'].includes(tag) && p.length >= 3 && p[1] && p[2]) out.push({ kind: 'card', front: nl(p[1]), back: nl(p.slice(2).join(' | ')) });
    else if (p.length >= 2 && p[0] && p[1] && !['FRAGE', 'TYP', 'VORDERSEITE'].includes(tag)) out.push({ kind: 'card', front: nl(p[0]), back: nl(p.slice(1).join(' | ')) });
  });
  return out;
}
const TYPE_LBL = { mc: 'Multiple Choice', tf: 'Wahr/Falsch', open: 'Probeaufgabe', input: 'Eingabe' };
function genPreview() {
  const box = $('#gen-out'); if (!box) return;
  if (!genItems.length) { box.innerHTML = '<div class="empty">Noch nichts gefunden. Tipp: Zeilen wie „Begriff: Erklärung“, Überschriften mit Stichpunkten oder „Frage? ↵ Antwort“ funktionieren am besten.</div>'; return; }
  const nc = genItems.filter(x => x.kind === 'card').length, nq = genItems.length - nc;
  box.innerHTML = `<div class="row between"><b class="sm">${genItems.length} Vorschläge (${nc} Karten, ${nq} Aufgaben)</b><button type="button" class="link" data-act="gen-all">alle an/aus</button></div><p class="xs muted">Automatisch erzeugt – kurz prüfen und unpassende abwählen.</p>
    <div class="stack" style="max-height:340px;overflow:auto">${genItems.map((x, i) => `<label class="gen-item"><input type="checkbox" name="gen" value="${i}" checked><span class="t">${x.kind === 'card'
      ? `🃏 <b>${multi(x.front)}</b><br><span class="muted">${multi(x.back)}</span>`
      : `${x.type === 'mc' ? '🔘' : x.type === 'tf' ? '⚖️' : '🧮'} <span class="chip c-gold">${TYPE_LBL[x.type]}</span> <b>${multi(x.q)}</b><br><span class="jade-t">✓ ${multi(x.a)}</span>${x.wrong && x.wrong.length ? `<br><span class="muted">✗ ${x.wrong.map(esc).join(' · ')}</span>` : ''}${x.explain ? `<br><span class="xs muted">${multi(x.explain)}</span>` : ''}`}</span></label>`).join('')}</div>`;
}
A['gen-all'] = () => { const cb = $$('#gen-out input[name=gen]'), on = cb.some(x => !x.checked); cb.forEach(x => { x.checked = on; }); };
A['gen-note'] = (d, el) => { const n = S.notes.find(x => x.id === el.value); if (!n) return; $('#gen-text').value = n.content || ''; if (n.moduleId && $('#mf [name=mod]')) $('#mf [name=mod]').value = n.moduleId; };
const genKey = x => normTxt(x.kind === 'card' ? x.front : x.q);
function genAdd(list) { const have = new Set(genItems.map(genKey)); let n = 0; list.forEach(x => { const k = genKey(x); if (!have.has(k)) { have.add(k); genItems.push(x); n++; } }); genPreview(); return n; }
A['gen-run'] = () => { const n = genAdd(genFromText($('#gen-text').value)); toast(n ? `${n} Vorschläge erzeugt` : 'Keine (neuen) Karten erkannt – siehe Tipp.'); };
A['gen-import'] = () => { const n = genAdd(parseImport($('#gen-ai').value)); toast(n ? `${n} Einträge eingelesen` : 'Kein passendes Format gefunden (Zeilen mit „|“).'); };
function aiPrompt(modName, n, kinds, material) {
  const fm = [];
  if (kinds.card) fm.push('KARTE | Frage | Antwort');
  if (kinds.mc) fm.push('MC | Frage | richtige Antwort | falsche Antwort 1 | falsche Antwort 2 | falsche Antwort 3');
  if (kinds.tf) fm.push('WF | Aussage | wahr oder falsch | kurze Begründung');
  if (kinds.open) fm.push('AUFGABE | Aufgabenstellung (Rechen-, Anwendungs- oder Transferaufgabe) | vollständige Musterlösung mit Rechenweg');
  return `Du bist Tutor:in an einer Hochschule für das Modul „${modName || 'mein Studienfach'}“.
Erstelle ${n} Lernelemente auf Deutsch, die genau das Wissen abfragen, das in einer Klausur verlangt wird.

Gib AUSSCHLIESSLICH Zeilen in diesem Format aus – eine pro Zeile, keine Nummerierung, keine Überschriften, kein Codeblock:
${fm.join('\n')}

Regeln:
- Das Zeichen „|“ trennt die Felder und darf in den Feldern selbst nicht vorkommen.
- Zeilenumbrüche innerhalb eines Feldes als \\n schreiben.
- Antworten kurz und präzise; falsche MC-Antworten müssen plausibel sein.
- Mische die Typen sinnvoll${kinds.card && fm.length > 1 ? ' (etwa die Hälfte KARTE)' : ''}, vom Einfachen zum Schweren.

${material.trim() ? `Lernmaterial:\n"""\n${material.trim().slice(0, 30000)}\n"""` : 'Es gibt kein Material: nutze die typischen Inhalte dieses Moduls auf Bachelor-Niveau.'}`;
}
A['gen-prompt'] = async () => {
  const f = $('#mf'), mod = modById(f.mod.value), n = +($('#gen-n').value) || 20;
  const kinds = {}; $$('input[name=gk]:checked', f).forEach(x => { kinds[x.value] = 1; });
  if (!Object.keys(kinds).length) { toast('Mindestens einen Typ wählen.'); return; }
  const txt = aiPrompt(mod ? mod.name : '', n, kinds, $('#gen-text').value);
  let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (_) { }
  if (ok) toast('Vorlage kopiert 📋');
  else { const ta = $('#gen-ai'); ta.value = txt; ta.select(); toast('Kopieren nicht möglich – Vorlage steht im Listenfeld markiert.', 5000); }
};
function openGenForm(preMod) {
  genItems = [];
  const mod = preMod || cardMod || (S.modules[0] || {}).id || '';
  const notes = [...S.notes].sort((a, b) => (b.u || 0) - (a.u || 0));
  openModal({
    wide: true, sticky: true, title: '✨ Karten & Aufgaben erzeugen', okText: 'Ausgewählte übernehmen',
    body: `<div class="form-grid">
      <div class="full"><label class="f">Modul (alles wird diesem Modul zugeordnet)</label><select name="mod">${modOptions(mod, 'Ohne Modul')}</select></div>
      <div class="full card flat" style="padding:14px">
        <h4>① Automatisch aus deinen Unterlagen</h4>
        <p class="xs muted" style="margin:2px 0 8px">Wähle eine Notiz oder füge Skript-Text ein. Erkannt werden u. a. „Begriff: Erklärung“, Definitionssätze („X ist …“), Formeln, **fette Begriffe**, Überschriften mit Stichpunkten und „Frage? ↵ Antwort“.</p>
        ${notes.length ? `<select data-change="gen-note" aria-label="Notiz wählen"><option value="">– Notiz übernehmen –</option>${notes.map(n => `<option value="${n.id}">${esc(n.title || 'Ohne Titel')}${n.moduleId && modById(n.moduleId) ? ' · ' + esc(modById(n.moduleId).name) : ''}</option>`).join('')}</select>` : ''}
        <textarea id="gen-text" style="min-height:120px;margin-top:8px" placeholder="z. B.&#10;BIP: Wert aller im Inland produzierten Endprodukte einer Periode&#10;Inflation ist der anhaltende Anstieg des Preisniveaus.&#10;## Funktionen des Geldes&#10;- Tauschmittel&#10;- Wertaufbewahrung&#10;- Recheneinheit"></textarea>
        <button type="button" class="btn btn-jade btn-sm mt" data-act="gen-run">✨ Vorschläge erzeugen</button>
      </div>
      <div class="full card flat" style="padding:14px">
        <h4>② Fertige Liste einfügen</h4>
        <p class="xs muted" style="margin:2px 0 8px">Eine Zeile pro Eintrag, Felder mit „|“ getrennt. So kannst du z. B. Listen aus deinen Mitschriften, von Kommiliton:innen oder aus Altklausuren schnell übernehmen:<br>
        <code>Frage | Antwort</code> · <code>MC | Frage | richtig | falsch | falsch | falsch</code> · <code>WF | Aussage | wahr/falsch | Begründung</code> · <code>AUFGABE | Aufgabe | Musterlösung</code></p>
        <textarea id="gen-ai" style="min-height:100px" placeholder="Was misst das BIP? | Den Wert aller im Inland produzierten Endprodukte&#10;MC | Wer setzt den Leitzins im Euroraum? | EZB | Bundesbank | EU-Kommission | IWF&#10;AUFGABE | Berechne Y für C=500, I=200, G=150, NX=-50 | Y = 800"></textarea>
        <button type="button" class="btn btn-jade btn-sm mt" data-act="gen-import">⬇ Liste einlesen</button>
        <details class="mt"><summary class="xs muted" style="cursor:pointer">Optional: Vorlage für einen externen KI-Chat kopieren</summary>
          <p class="xs muted" style="margin:6px 0">Die App selbst bleibt offline. Nur wenn du willst, kopierst du diese Vorlage selbst in einen Chat und fügst die Antwort oben ein.</p>
          <div class="row wrap" style="gap:8px">
            <label class="xs b">Anzahl <input type="number" id="gen-n" value="20" min="5" max="60" style="width:70px;display:inline-block"></label>
            ${[['card', '🃏 Karten'], ['mc', '🔘 Multiple Choice'], ['tf', '⚖️ Wahr/Falsch'], ['open', '🧮 Probeaufgaben']].map(([k, l]) => `<label class="chip c-gray" style="cursor:pointer"><input type="checkbox" name="gk" value="${k}" checked> ${l}</label>`).join('')}
          </div>
          <button type="button" class="btn btn-ghost btn-sm mt" data-act="gen-prompt">📋 Vorlage kopieren</button>
        </details>
      </div>
      <div class="full" id="gen-out"></div></div>`,
    onOk: f => {
      const modId = f.mod.value || null, sel = $$('#gen-out input[name=gen]:checked', f).map(x => genItems[+x.value]).filter(Boolean);
      if (!sel.length) { toast('Nichts ausgewählt – erst Vorschläge erzeugen oder einlesen.'); return false; }
      ensurePlus(); const have = new Set(S.cards.filter(c => c.moduleId === modId).map(c => normTxt(c.front)));
      const haveQ = new Set(S.questions.filter(q => q.moduleId === modId).map(q => normTxt(q.q)));
      let nc = 0, nq = 0, dup = 0;
      sel.forEach(x => {
        if (x.kind === 'card') { if (have.has(normTxt(x.front))) { dup++; return; } have.add(normTxt(x.front)); S.cards.push(newCard(modId, x.front, x.back)); nc++; }
        else { if (haveQ.has(normTxt(x.q))) { dup++; return; } haveQ.add(normTxt(x.q)); S.questions.push({ id: uid(), moduleId: modId, type: x.type, q: x.q, a: x.a, wrong: x.wrong || [], explain: x.explain || '', u: Date.now() }); nq++; }
      });
      genItems = []; save(); render();
      toast(`${nc} Karte${nc === 1 ? '' : 'n'}${nq ? ` + ${nq} Aufgabe${nq === 1 ? '' : 'n'}` : ''} angelegt${dup ? ` (${dup} doppelte übersprungen)` : ''} 🌸`, 4000);
    }
  });
}
A['card-gen'] = d => openGenForm(d && d.mod);

/* =====================  PROBETESTS & PROBEAUFGABEN  ===================== */
let quiz = null;
const testCfg = { mod: '', n: 10, types: { mc: 1, tf: 1, input: 1, open: 1 }, time: 0 };
const gradeOf = pct => { const T = [[95, '1,0'], [90, '1,3'], [85, '1,7'], [80, '2,0'], [75, '2,3'], [70, '2,7'], [65, '3,0'], [60, '3,3'], [55, '3,7'], [50, '4,0']]; const g = T.find(([p]) => pct >= p); return g ? g[1] : '5,0'; };
function buildQuiz(cfg) {
  ensurePlus();
  const ty = cfg.types, cards = modCards(cfg.mod), items = [];
  const distract = c => {
    const same = shuffle(S.cards.filter(x => x.id !== c.id && x.moduleId === c.moduleId && normTxt(x.back) !== normTxt(c.back))).map(x => x.back);
    const other = shuffle(S.cards.filter(x => x.id !== c.id && x.moduleId !== c.moduleId && normTxt(x.back) !== normTxt(c.back))).map(x => x.back);
    return [...new Set([...same, ...other])].slice(0, 3);
  };
  modQs(cfg.mod).forEach(q => {
    if (cfg.only && !cfg.only.has('q:' + q.id)) return;
    if (q.type === 'mc' && ty.mc) items.push({ src: 'q', ref: q.id, mod: q.moduleId, type: 'mc', q: q.q, a: q.a, opts: shuffle([q.a, ...(q.wrong || []).slice(0, 4)]), explain: q.explain, w: Math.random() + .4 });
    else if (q.type === 'tf' && ty.tf) items.push({ src: 'q', ref: q.id, mod: q.moduleId, type: 'tf', q: q.q, truth: q.a === 'wahr', a: q.a === 'wahr' ? 'Wahr' : 'Falsch', explain: q.explain, w: Math.random() + .4 });
    else if (q.type === 'open' && ty.open) items.push({ src: 'q', ref: q.id, mod: q.moduleId, type: 'open', q: q.q, a: q.a, explain: q.explain, w: Math.random() + .4 });
  });
  cards.forEach(c => {
    if (cfg.only && !cfg.only.has('c:' + c.id)) return;
    const ds = distract(c), opts = [];
    if (ty.mc && ds.length >= 2) opts.push('mc');
    if (ty.tf && ds.length >= 1) opts.push('tf');
    if (ty.input || (!opts.length && (ty.mc || ty.tf))) opts.push('input');
    if (!opts.length) return;
    const type = opts[Math.floor(Math.random() * opts.length)], weak = (c.lapses || 0) * .5 + (2.5 - (c.ease || 2.5)) + (c.reps ? 0 : .3);
    const base = { src: 'card', ref: c.id, mod: c.moduleId, q: c.front, a: c.back, w: Math.random() + weak };
    if (type === 'mc') items.push({ ...base, type, opts: shuffle([c.back, ...ds]) });
    else if (type === 'tf') { const truth = Math.random() < .5; items.push({ ...base, type, truth, shown: truth ? c.back : ds[0] }); }
    else items.push({ ...base, type: 'input' });
  });
  return items.sort((a, b) => b.w - a.w).slice(0, cfg.n).sort(() => Math.random() - .5);
}
function startQuiz(cfg) {
  const items = buildQuiz(cfg);
  if (!items.length) { toast('Keine passenden Karten/Aufgaben – erstelle zuerst Karten oder wähle andere Fragetypen.', 4000); return; }
  quiz = { items, i: 0, start: Date.now(), limit: (cfg.time || 0) * 60, mod: cfg.mod || null };
  uniTab = 'tests'; if (current !== 'uni') go('uni', { top: true }); else render(true);
  if (items.length < cfg.n && !cfg.only) toast(`Nur ${items.length} Fragen verfügbar – mehr Karten machen den Test vielfältiger.`, 3500);
}
function finishQuiz(timeout) {
  const z = quiz; if (!z || z.result) return; ensurePlus();
  z.items.forEach(it => { if (it.score == null) it.score = 0; });
  const total = z.items.length, score = z.items.reduce((a, it) => a + it.score, 0), pct = Math.round(100 * score / total), before = coins();
  const byMod = {}; z.items.forEach(it => { if (it.mod) byMod[it.mod] = (byMod[it.mod] || 0) + it.score; });
  const bossBefore = activeBosses().map(b => [b.mod, b.left, b.dead]);
  const t = { id: uid(), date: today(), ts: Date.now(), mod: z.mod, n: total, score, pct, byMod, items: z.items.map(it => ({ s: it.src === 'card' ? 'c' : 'q', r: it.ref, v: it.score })), dur: Math.round((Date.now() - z.start) / 1000), u: Date.now() };
  S.tests.push(t);
  const hits = bossBefore.map(([mod, left, dead]) => { const b = activeBosses().find(x => x.mod === mod); return b && !dead ? { name: b.m ? b.m.name : '', dmg: left - b.left, killed: b.dead } : null; }).filter(x => x && x.dmg > 0);
  let re = 0; z.items.forEach(it => { if (it.src === 'card' && it.score < 1) { const c = S.cards.find(x => x.id === it.ref); if (c && c.due > today()) { c.due = today(); c.u = Date.now(); re++; } } });
  z.result = { ...t, timeout: !!timeout, re, hits, gain: coins() - before }; save();
  if (hits.some(h => h.killed)) setTimeout(() => { petals(innerWidth / 2, innerHeight / 3, 50); toast('🐲⚔️ Prüfungsdrache besiegt! +' + BOSS_REWARD + ' 🪙', 5000); }, 100);
  if (pct >= 80) setTimeout(() => petals(innerWidth / 2, innerHeight / 3, 30), 50);
}
const qCur = () => quiz && quiz.items[quiz.i];
function quizHTML() {
  const z = quiz; if (z.result) return quizResultHTML();
  const it = qCur(), n = z.items.length, answered = it.score != null;
  const rem = z.limit ? Math.max(0, z.limit - (Date.now() - z.start) / 1000) : 0;
  let ans = '';
  if (it.type === 'mc') ans = `<div class="stack">${it.opts.map((o, i) => { const cls = !answered ? '' : o === it.a ? 'ok' : o === it.given ? 'bad' : ''; return `<button class="quiz-opt ${cls}" data-act="quiz-pick" data-i="${i}" ${answered ? 'disabled' : ''}><b>${'ABCDEF'[i]}</b> ${multi(o)}</button>`; }).join('')}</div>`;
  else if (it.type === 'tf') ans = `<div class="grid g2" style="gap:10px">${[[1, '✓ Wahr'], [0, '✗ Falsch']].map(([v, l]) => { const cls = !answered ? '' : (!!v === it.truth) ? 'ok' : (!!v === it.given) ? 'bad' : ''; return `<button class="quiz-opt ${cls}" style="text-align:center" data-act="quiz-tf" data-v="${v}" ${answered ? 'disabled' : ''}>${l}</button>`; }).join('')}</div>
    ${answered && it.src === 'card' && !it.truth ? `<div class="note-box mt">Richtige Antwort: <b>${multi(it.a)}</b></div>` : ''}`;
  else {
    if (!it.revealed) ans = `<textarea id="quiz-in" style="min-height:${it.type === 'open' ? 140 : 80}px" placeholder="${it.type === 'open' ? 'Deinen Lösungsweg notieren (optional) …' : 'Deine Antwort …'}">${esc(it.given || '')}</textarea>
      <button class="btn btn-jade" style="width:100%;padding:12px" data-act="quiz-check">${it.type === 'open' ? 'Musterlösung zeigen' : 'Prüfen'}</button>`;
    else ans = `${it.given ? `<div class="card flat" style="padding:12px"><div class="xs muted b">Deine Antwort</div><div class="sm">${multi(it.given)}</div></div>` : ''}
      <div class="card flat" style="padding:12px;border-color:var(--jade-border)"><div class="xs jade-t b">${it.type === 'open' ? 'Musterlösung' : 'Richtige Antwort'}</div><div class="sm">${multi(it.a)}</div></div>
      ${answered ? '' : `<p class="xs muted center">${it.sim >= .6 ? 'Fast – ' : ''}Wie gut lag deine Antwort?</p><div class="grid g3" style="gap:8px"><button class="btn btn-danger" data-act="quiz-self" data-s="0">✗ Falsch</button><button class="btn btn-ghost" data-act="quiz-self" data-s="0.5">〜 Teilweise</button><button class="btn btn-jade" data-act="quiz-self" data-s="1">✓ Richtig</button></div>`}`;
  }
  const fb = answered ? `<div class="row between wrap" style="gap:8px"><span class="b ${it.score >= 1 ? 'jade-t' : it.score > 0 ? 'gold-t' : 'pink-t'}">${it.score >= 1 ? '✓ Richtig!' : it.score > 0 ? '〜 Teilweise' : '✗ Leider falsch'}${it.score > 0 && bossByMod(it.mod) ? ` <span class="chip c-pink">⚔️ −${Math.round(it.score * 10)} HP</span>` : ''}</span>${it.explain ? `<span class="xs muted grow">${multi(it.explain)}</span>` : ''}<button class="btn btn-pink" data-act="quiz-next">${z.i + 1 < n ? 'Weiter →' : 'Auswerten 🎯'}</button></div>` : '';
  return `<div class="row between"><button class="btn btn-ghost btn-sm" data-act="quiz-quit">← Abbrechen</button><span class="xs muted">Frage ${z.i + 1} von ${n}</span>${z.limit ? `<span class="chip c-gold" data-qt>⏳ ${mmss(rem)}</span>` : '<span></span>'}</div>
    ${bar(Math.round(100 * z.i / n))}
    <div class="card"><div class="row wrap" style="gap:6px">${modChip(it.mod)}<span class="chip c-gray">${it.type === 'tf' ? 'Wahr oder falsch?' : it.src === 'card' && it.type === 'input' ? 'Antwort eingeben' : TYPE_LBL[it.type]}</span></div>
      <div class="quiz-text">${multi(it.q)}</div>${it.type === 'tf' && it.src === 'card' ? `<div class="quiz-stmt"><span class="xs muted">Antwort:</span><br>${multi(it.shown)}</div>` : ''}</div>
    ${ans}${fb}`;
}
function quizResultHTML() {
  const r = quiz.result, emo = r.pct >= 90 ? '🏆' : r.pct >= 75 ? '🌸' : r.pct >= 50 ? '🌱' : '💪';
  const wrong = quiz.items.filter(it => it.score < 1);
  return `<div class="card center hero" style="padding:28px"><div style="font-size:48px">${emo}</div>
      <h2 style="margin:6px 0 2px">${r.pct} % · Note ${gradeOf(r.pct)}</h2>
      <p class="sm muted">${fmtNum(r.score)} von ${r.n} Punkten · ${fmtDur(Math.max(60, r.dur))}${r.timeout ? ' · Zeit abgelaufen ⏰' : ''}</p>
      <div class="row wrap" style="justify-content:center;margin-top:10px">${r.gain > 0 ? `<span class="chip c-gold">+${r.gain} 🪙 für deinen Garten</span>` : ''}${(r.hits || []).map(h => `<span class="chip ${h.killed ? 'c-gold' : 'c-pink'}">⚔️ ${h.killed ? 'Drache besiegt' : '−' + h.dmg + ' HP'} · ${esc(h.name)}</span>`).join('')}${r.re ? `<span class="chip c-pink">${r.re} Karte${r.re > 1 ? 'n' : ''} wieder fällig gesetzt</span>` : ''}</div>
      <div class="row wrap mt2" style="justify-content:center">${wrong.length ? `<button class="btn btn-pink" data-act="quiz-retry">🔁 Fehler nochmal (${wrong.length})</button>` : ''}<button class="btn btn-jade" data-act="quiz-again">Neuer Test</button><button class="btn btn-ghost" data-act="quiz-quit">Fertig</button></div></div>
    <h3 style="font-size:16px">Auswertung</h3>
    <div class="stack">${quiz.items.map(it => `<div class="item" style="align-items:flex-start"><span style="font-size:18px">${it.score >= 1 ? '✅' : it.score > 0 ? '🟡' : '❌'}</span><div class="t"><b>${multi(it.q)}</b>${it.type === 'tf' && it.src === 'card' ? `<div class="xs muted">gezeigt: ${multi(it.shown)}</div>` : ''}
      ${it.score < 1 && it.given != null && it.given !== '' && typeof it.given === 'string' ? `<div class="xs pink-t">Deine Antwort: ${multi(it.given)}</div>` : ''}<div class="xs jade-t">✓ ${it.type === 'tf' ? (it.truth ? 'Wahr' : 'Falsch') + (it.src === 'card' ? ' · richtige Antwort: ' + multi(it.a) : '') : multi(it.a)}</div>${it.explain ? `<div class="xs muted">${multi(it.explain)}</div>` : ''}</div>${modChip(it.mod)}</div>`).join('')}</div>`;
}
A['quiz-pick'] = d => { const it = qCur(); if (!it || it.score != null) return; it.given = it.opts[+d.i]; it.score = it.given === it.a ? 1 : 0; render(); };
A['quiz-tf'] = d => { const it = qCur(); if (!it || it.score != null) return; it.given = d.v === '1'; it.score = it.given === it.truth ? 1 : 0; render(); };
A['quiz-check'] = () => {
  const it = qCur(); if (!it) return; const v = ($('#quiz-in') || {}).value || '';
  it.given = v.trim(); it.revealed = true;
  if (it.type === 'input' && it.given) { it.sim = similarity(it.given, it.a); if (it.sim >= .85) it.score = 1; }
  render();
};
A['quiz-self'] = d => { const it = qCur(); if (it) { it.score = +d.s; render(); } };
A['quiz-next'] = () => { if (!quiz) return; if (quiz.i + 1 < quiz.items.length) { quiz.i++; render(); } else { finishQuiz(false); render(true); } };
A['quiz-quit'] = () => {
  if (quiz && !quiz.result && quiz.items.some(it => it.score != null)) { confirmBox('Test abbrechen? Bisherige Antworten werden nicht gewertet.', 'Ja, abbrechen', () => { quiz = null; render(); }); return; }
  quiz = null; render();
};
A['quiz-again'] = () => { quiz = null; render(true); };
A['quiz-retry'] = () => {
  const wrong = quiz.items.filter(it => it.score < 1).map(it => ({ ...it, given: undefined, score: null, revealed: false, sim: 0, opts: it.opts ? shuffle(it.opts) : undefined }));
  quiz = { items: shuffle(wrong), i: 0, start: Date.now(), limit: 0, mod: quiz.mod }; render(true);
};
A['quiz-mod'] = d => { testCfg.mod = d.id; quiz = quiz && !quiz.result ? quiz : null; uniTab = 'tests'; if (current !== 'uni') go('uni', { top: true }); else render(true); };
A['quiz-start'] = () => startQuiz(testCfg);
A['quiz-exam'] = () => startQuiz({ mod: testCfg.mod, n: 20, types: { mc: 1, tf: 1, input: 1, open: 1 }, time: 40 });
A['tcfg-mod'] = (d, el) => { testCfg.mod = el.value; render(); };
A['tcfg-n'] = d => { testCfg.n = +d.n; render(); };
A['tcfg-time'] = (d, el) => { testCfg.time = +el.value; };
A['tcfg-type'] = (d, el) => { testCfg.types[d.k] = el.checked ? 1 : 0; };
setInterval(() => {
  if (!quiz || quiz.result || !quiz.limit) return;
  const rem = quiz.limit - (Date.now() - quiz.start) / 1000;
  $$('[data-qt]').forEach(n => { n.textContent = '⏳ ' + mmss(Math.max(0, rem)); });
  if (rem <= 0) { finishQuiz(true); toast('⏰ Zeit ist um – dein Test wird ausgewertet.', 4000); if (current === 'uni' && uniTab === 'tests') render(true); }
}, 1000);

function uniTests() {
  ensurePlus();
  if (quiz) return quizHTML();
  if (testCfg.mod && !modById(testCfg.mod)) testCfg.mod = '';
  const nc = modCards(testCfg.mod).length, qs = modQs(testCfg.mod), m = modById(testCfg.mod);
  const hist = S.tests.filter(t => !testCfg.mod || t.mod === testCfg.mod).slice().sort((a, b) => b.ts - a.ts);
  const last = hist.slice(0, 8).reverse();
  const avg = hist.length ? Math.round(hist.slice(0, 5).reduce((a, t) => a + t.pct, 0) / Math.min(5, hist.length)) : null;
  const builder = `<div class="card hero accent-l">
    <h3>🎯 Probetest starten</h3>
    <p class="xs muted" style="margin:2px 0 12px">Die App mischt Fragen aus deinen Karteikarten (als Multiple Choice, Wahr/Falsch oder Eingabe) und deinen Probeaufgaben. Schwache Karten kommen öfter dran; falsch beantwortete Karten werden automatisch wieder fällig.</p>
    <div class="grid g2" style="gap:12px">
      <div><label class="f">Modul</label><select data-change="tcfg-mod">${modOptions(testCfg.mod, 'Alle Module')}</select><div class="xs muted" style="margin-top:4px">${nc} Karten · ${qs.length} Probeaufgaben verfügbar</div></div>
      <div><label class="f">Zeitlimit</label><select data-change="tcfg-time">${[[0, 'ohne Zeitlimit'], [5, '5 Minuten'], [10, '10 Minuten'], [20, '20 Minuten'], [45, '45 Minuten'], [90, '90 Minuten']].map(([v, l]) => `<option value="${v}" ${testCfg.time === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    </div>
    <label class="f mt">Anzahl Fragen</label><div class="seg">${[5, 10, 20, 30].map(n => `<button type="button" class="${testCfg.n === n ? 'on' : ''}" data-act="tcfg-n" data-n="${n}">${n}</button>`).join('')}</div>
    <label class="f mt">Fragetypen</label><div class="row wrap">${[['mc', '🔘 Multiple Choice'], ['tf', '⚖️ Wahr/Falsch'], ['input', '⌨️ Antwort eingeben'], ['open', '🧮 Probeaufgaben']].map(([k, l]) => `<label class="chip c-gray" style="cursor:pointer"><input type="checkbox" ${testCfg.types[k] ? 'checked' : ''} data-change="tcfg-type" data-k="${k}"> ${l}</label>`).join('')}</div>
    <div class="row wrap mt2"><button class="btn btn-jade" data-act="quiz-start">▶ Test starten</button><button class="btn btn-gold" data-act="quiz-exam" title="20 gemischte Fragen, 40 Minuten">🎓 Klausur-Simulation</button></div></div>`;
  const histCard = `<div class="card"><div class="row between"><h3>📊 Verlauf${m ? ' · ' + esc(m.name) : ''}</h3>${avg !== null ? `<span class="chip ${avg >= 80 ? 'c-jade' : avg >= 50 ? 'c-gold' : 'c-pink'}">Ø letzte 5: ${avg} % · Note ${gradeOf(avg)}</span>` : ''}</div>
    ${last.length >= 2 ? `<div class="mt">${barChart(last.map(t => t.pct), last.map(t => fmtShort(t.date)), false, '%')}</div>` : ''}
    <div class="stack mt">${hist.length ? hist.slice(0, 6).map(t => `<div class="item"><span class="b ${t.pct >= 80 ? 'jade-t' : t.pct >= 50 ? 'gold-t' : 'pink-t'}" style="width:48px">${t.pct} %</span><span class="t">${t.mod && modById(t.mod) ? esc(modById(t.mod).name) : 'Alle Module'} · ${t.n} Fragen<div class="xs muted">${fmtDate(t.date)} · Note ${gradeOf(t.pct)}</div></span></div>`).join('') : '<div class="empty">Noch keine Tests. Dein erster Probetest bringt dir auch Münzen für den Garten 🪙</div>'}</div></div>`;
  const bank = `<div class="card"><div class="row between wrap"><h3>🧮 Probeaufgaben (${qs.length})</h3><div class="row wrap"><button class="btn btn-pink btn-sm" data-act="card-gen" data-mod="${testCfg.mod}">✨ Erzeugen / Liste</button><button class="btn btn-jade btn-sm" data-act="q-new">+ Aufgabe</button></div></div>
    <p class="xs muted" style="margin:4px 0 10px">Eigene Klausur-, Rechen- und Verständnisaufgaben mit Musterlösung, Multiple-Choice-Fragen mit eigenen Falschantworten oder Wahr/Falsch-Aussagen.</p>
    <div class="stack">${qs.length ? qs.slice().reverse().map(q => `<div class="item"><span>${q.type === 'mc' ? '🔘' : q.type === 'tf' ? '⚖️' : '🧮'}</span><div class="t"><b>${esc(q.q.length > 140 ? q.q.slice(0, 140) + ' …' : q.q)}</b><div class="row wrap" style="gap:4px;margin-top:3px">${modChip(q.moduleId)}<span class="chip c-gray">${TYPE_LBL[q.type]}</span></div></div><button class="btn btn-ghost btn-sm" data-act="q-edit" data-id="${q.id}" aria-label="Bearbeiten">✎</button></div>`).join('') : '<div class="empty">Noch keine Probeaufgaben. Tipp: Altklausur-Aufgaben abtippen oder als Liste einfügen (✨ Erzeugen).</div>'}</div></div>`;
  const bosses = activeBosses().filter(b => !testCfg.mod || b.mod === testCfg.mod).map(b => bossCardHTML(b, false)).join('');
  return bosses + builder + `<div class="grid g2">${histCard}${bank}</div>`;
}
A['q-new'] = () => openQForm(null);
A['q-edit'] = d => openQForm(d.id);
function openQForm(id) {
  ensurePlus();
  const q = id ? S.questions.find(x => x.id === id) : { type: 'open', q: '', a: '', wrong: [], explain: '', moduleId: testCfg.mod || (S.modules[0] || {}).id };
  if (!q) return;
  openModal({
    wide: true, title: id ? 'Probeaufgabe bearbeiten' : 'Neue Probeaufgabe', danger: id ? 'Löschen' : null,
    onDanger: () => { S.questions = S.questions.filter(x => x.id !== id); save(); render(); },
    body: `<div class="form-grid">
      <div><label class="f">Modul</label><select name="mod">${modOptions(q.moduleId, 'Ohne Modul')}</select></div>
      <div><label class="f">Typ</label><select name="type">${Object.entries({ open: '🧮 Offene Aufgabe (Musterlösung)', mc: '🔘 Multiple Choice', tf: '⚖️ Wahr / Falsch' }).map(([k, l]) => `<option value="${k}" ${q.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="full"><label class="f">Frage / Aufgabenstellung / Aussage</label><textarea name="q" style="min-height:80px" autofocus>${esc(q.q)}</textarea></div>
      <div class="full"><label class="f">Richtige Antwort · Musterlösung · bei Wahr/Falsch: „wahr“ oder „falsch“</label><textarea name="a" style="min-height:80px">${esc(q.a)}</textarea></div>
      <div class="full"><label class="f">Nur Multiple Choice: falsche Antworten (eine pro Zeile)</label><textarea name="wrong" style="min-height:70px">${esc((q.wrong || []).join('\n'))}</textarea></div>
      <div class="full"><label class="f">Erklärung (optional, wird nach der Antwort gezeigt)</label><input type="text" name="explain" value="${esc(q.explain || '')}"></div></div>`,
    onOk: f => {
      const type = f.type.value, qq = f.q.value.trim(); let a = f.a.value.trim(); const wrong = f.wrong.value.split('\n').map(x => x.trim()).filter(Boolean);
      if (!qq || !a) { toast('Bitte Frage und Antwort ausfüllen.'); return false; }
      if (type === 'mc' && wrong.length < 1) { toast('Multiple Choice braucht mindestens eine falsche Antwort.'); return false; }
      if (type === 'tf') a = /^(w|t|j|r|y)/i.test(a) ? 'wahr' : 'falsch';
      const vals = { moduleId: f.mod.value || null, type, q: qq, a, wrong, explain: f.explain.value.trim(), u: Date.now() };
      if (id) Object.assign(q, vals); else S.questions.push({ id: uid(), ...vals });
      save(); render();
    }
  });
}

/* =====================  LERNGARTEN & HAUSTIER  ===================== */
/* Münzen werden aus deinen echten Lerndaten berechnet (nicht gespeichert):
   1 Min Lernzeit = 1 🪙 · Karte wiederholt = 2 🪙 · Test: 3 🪙 pro Punkt (+10 ab 80 %) · Tagesquests.
   Pflanzen wachsen nur mit Lernpunkten, die NACH dem Pflanzen gesammelt werden. */
const QUESTS = [
  { id: 'study', ico: '⏱️', name: () => `${S.settings.studyGoalMin} Min lernen`, goal: () => S.settings.studyGoalMin, coins: 15 },
  { id: 'cards', ico: '🃏', name: () => '10 Karten wiederholen', goal: () => 10, coins: 10 },
  { id: 'test', ico: '🎯', name: () => '1 Probetest', goal: () => 1, coins: 10 }
];
const QUEST_ALL = 15;
function dayMaps() {
  ensurePlus(); const st = {}, td = {}; let sec = 0;
  S.sessions.forEach(s => { sec += s.sec; st[s.date] = (st[s.date] || 0) + s.sec; });
  S.tests.forEach(t => { td[t.date] = (td[t.date] || 0) + 1; });
  return { st, td, rv: S.reviewLog, sec };
}
function questVals(d, M = dayMaps()) { return [Math.round((M.st[d] || 0) / 60), M.rv[d] || 0, M.td[d] || 0]; }
function earnedTotal() {
  const M = dayMaps(); let c = Math.floor(M.sec / 60);
  Object.values(M.rv).forEach(n => { c += n * 2; });
  S.tests.forEach(t => { c += Math.round(t.score * 3) + (t.pct >= 80 ? 10 : 0); });
  new Set([...Object.keys(M.st), ...Object.keys(M.rv), ...Object.keys(M.td)]).forEach(d => {
    const v = questVals(d, M); let all = true;
    QUESTS.forEach((q, i) => { if (v[i] >= q.goal()) c += q.coins; else all = false; });
    if (all) c += QUEST_ALL;
  });
  return c + BOSS_REWARD * bossesBeaten().length;
}
function G() { if (!S.garden || typeof S.garden !== 'object') S.garden = { spent: 0, bonus: 0, slots: 12, plots: [], pet: null, u: 0 }; const g = S.garden; g.slots = clamp(+g.slots || 12, 12, 30); if (!Array.isArray(g.plots)) g.plots = []; g.spent = +g.spent || 0; g.bonus = +g.bonus || 0; return g; }
const coins = () => { const g = S.garden || { spent: 0, bonus: 0 }; return Math.max(0, earnedTotal() + (g.bonus || 0) - (g.spent || 0)); };
function activitySince(ts, withReading) {
  ensurePlus(); const d0 = dkey(new Date(ts)); let p = 0;
  if (withReading) (S.readLog || []).forEach(l => { if ((l.u || 0) >= ts) p += l.min ? l.min * .5 : (+l.pages || 0) * .25; });
  S.sessions.forEach(s => { if ((s.ts || parseD(s.date).getTime() + 12 * 36e5) >= ts) p += s.sec / 60; });
  Object.entries(S.reviewLog).forEach(([d, n]) => { if (d >= d0) p += n * .5; });
  S.tests.forEach(t => { if (t.ts >= ts) p += t.score * 2; });
  return p;
}
function lastActive() {
  ensurePlus(); let best = '';
  S.sessions.forEach(s => { if (s.date > best) best = s.date; });
  Object.keys(S.reviewLog).forEach(d => { if (S.reviewLog[d] > 0 && d > best) best = d; });
  S.tests.forEach(t => { if (t.date > best) best = t.date; });
  return best;
}
const idleDays = () => { const l = lastActive(); return l ? Math.max(0, diffDays(l, today())) : 99; };
const LEVELS = [[1, '入门', 'Anfänger:in'], [3, '学徒', 'Lehrling'], [5, '学生', 'Student:in'], [8, '学者', 'Gelehrte:r'], [12, '先生', 'Mentor:in'], [16, '大师', 'Meister:in'], [22, '宗师', 'Großmeister:in']];
function levelInfo() {
  const e = earnedTotal(), lv = Math.floor(Math.sqrt(e / 40)) + 1, a = 40 * (lv - 1) ** 2, b = 40 * lv ** 2;
  const t = LEVELS.filter(x => x[0] <= lv).pop();
  return { lv, pct: Math.round(100 * (e - a) / (b - a)), cn: t[1], title: t[2], need: b - e };
}

/* Shop: Pflanzen wachsen mit Lernpunkten (≈ Lernminuten), Deko steht sofort */
const SHOP = {
  tulip: { e: '🌷', n: 'Tulpe', p: 20, grow: 30, cat: 'plant', d: 'Blüht schon nach einer guten Lerneinheit.' },
  sun: { e: '🌻', n: 'Sonnenblume', p: 30, grow: 45, cat: 'plant', d: 'Wendet sich deinem Fleiß zu.' },
  lotus: { e: '🪷', n: 'Lotus', p: 45, grow: 60, cat: 'plant', d: 'Wächst aus dem Schlamm zur Blüte – wie Wissen.' },
  hibis: { e: '🌺', n: 'Hibiskus', p: 50, grow: 75, cat: 'plant', d: 'Leuchtend und ausdauernd.' },
  chrys: { e: '🌼', n: 'Chrysantheme', p: 40, grow: 60, cat: 'plant', d: 'Symbol für ein langes Leben.' },
  bamboo: { e: '🎋', n: 'Bambus', p: 60, grow: 90, cat: 'plant', tree: 1, d: 'Biegt sich, bricht nicht – Ausdauer.' },
  pine: { e: '🌲', n: 'Kiefer', p: 80, grow: 120, cat: 'plant', tree: 1, d: 'Immergrün, wie dein Streak.' },
  maple: { e: '🍁', n: 'Fächerahorn', p: 100, grow: 150, cat: 'plant', tree: 1, d: 'Färbt sich nach vielen Lernstunden.' },
  sakura: { e: '🌸', n: 'Kirschbaum', p: 120, grow: 180, cat: 'plant', tree: 1, d: 'Der Star deines Gartens. 樱花' },
  peach: { e: '🍑', n: 'Pfirsichbaum', p: 150, grow: 240, cat: 'plant', tree: 1, d: 'Pfirsiche der Unsterblichkeit 仙桃.' },
  bonsai: { e: '🪴', n: 'Bonsai', p: 220, grow: 360, cat: 'plant', tree: 1, d: 'Geduld in Reinform – 6 Lernstunden.' },
  stone: { e: '🪨', n: 'Zen-Stein', p: 15, cat: 'deco', d: 'Ruhe und Klarheit.' },
  chime: { e: '🎐', n: 'Windspiel', p: 25, cat: 'deco', d: 'Klingt nach Sommer und Ruhe.' },
  butter: { e: '🦋', n: 'Schmetterling', p: 30, cat: 'deco', d: 'Kommt nur in blühende Gärten.' },
  lantern: { e: '🏮', n: 'Laterne', p: 40, cat: 'deco', d: 'Leuchtet für späte Lernabende.' },
  koi: { e: '🐟', n: 'Koi-Teich', p: 70, cat: 'deco', d: 'Der Koi, der den Wasserfall erklimmt, wird zum Drachen.' },
  tea: { e: '🍵', n: 'Teeplatz', p: 90, cat: 'deco', d: 'Für die verdiente Pause.' },
  torii: { e: '⛩️', n: 'Torii-Tor', p: 160, cat: 'deco', d: 'Das Tor zu deinem Garten.' },
  pagoda: { e: '🏯', n: 'Pagode', p: 320, cat: 'deco', d: 'Ein Wahrzeichen für echte Meister:innen.' },
  dango: { e: '🍡', n: 'Dango', p: 10, cat: 'treat', d: 'Macht dein Haustier für heute glücklich.' },
  jiaozi: { e: '🥟', n: 'Jiaozi', p: 20, cat: 'treat', d: 'Lieblingsessen – mit extra Freude.' },
  bow: { e: '🎀', n: 'Schleife', p: 80, cat: 'acc', d: 'Ein Accessoire für dein Haustier.' },
  hat: { e: '🎓', n: 'Doktorhut', p: 150, cat: 'acc', d: 'Für die Klausurphase.' },
  crown: { e: '👑', n: 'Krone', p: 300, cat: 'acc', d: 'Nur für wahre Lernmeister:innen.' }
};
const PETS = {
  koi: { n: 'Koi', cn: '锦鲤', st: ['🥚', '🐟', '🐠', '🐲', '🐉'], d: 'Wird durch Fleiß zum Drachen – wie in der Legende.' },
  dragon: { n: 'Drache', cn: '龙', st: ['🥚', '🦎', '🐲', '🐉', '🐉'], d: 'Stark, mutig, Wushu-tauglich.' },
  panda: { n: 'Panda', cn: '熊猫', st: ['🥚', '🐼', '🐼', '🐼', '🐼'], d: 'Gemütlich, aber bleibt dran.' },
  fox: { n: 'Fuchs', cn: '狐狸', st: ['🥚', '🦊', '🦊', '🦊', '🦊'], d: 'Schlau und neugierig.' },
  cat: { n: 'Katze', cn: '猫', st: ['🥚', '🐱', '🐱', '🐈', '🐈'], d: 'Glückskatze für jede Klausur.' },
  bunny: { n: 'Hase', cn: '兔', st: ['🥚', '🐰', '🐰', '🐇', '🐇'], d: 'Flink – wie der Mondhase.' }
};
const PET_STAGES = [[0, 'Ei', 54], [30, 'Baby', 52], [300, 'Jungtier', 66], [1500, 'Erwachsen', 80], [4000, 'Meister', 92]];
function petInfo() {
  const p = S.garden && S.garden.pet; if (!p) return null;
  const xp = activitySince(p.at, true) + (+p.bonus || 0); let si = 0; PET_STAGES.forEach((s, i) => { if (xp >= s[0]) si = i; });
  const nx = PET_STAGES[si + 1], idle = idleDays(), fed = p.fedOn === today();
  const mood = fed || idle === 0 ? ['😊', 'glücklich', 'happy'] : idle === 1 ? ['🙂', 'zufrieden', 'ok'] : idle <= 3 ? ['😟', 'hungrig nach Wissen', 'hungry'] : ['😢', 'traurig – lern mal wieder mit mir', 'sad'];
  return { p, def: PETS[p.kind] || PETS.koi, xp, si, stage: PET_STAGES[si], next: nx, pct: nx ? Math.round(100 * (xp - PET_STAGES[si][0]) / (nx[0] - PET_STAGES[si][0])) : 100, mood, idle };
}
function petLines(pi) {
  const L = [], due = dueCards().length, M = dayMaps(), v = questVals(today(), M), ne = nextExam();
  if (pi.si === 0) L.push(`*knack* … Noch ${Math.max(1, Math.ceil(PET_STAGES[1][0] - pi.xp))} Lernpunkte, dann schlüpfe ich! 🥚`);
  if (pi.idle >= 2 && pi.idle < 99) L.push(`Ich hab dich vermisst! ${pi.idle} Tage ohne Lernen … 🥺`);
  if (due) L.push(`${due} Karteikarte${due > 1 ? 'n warten' : ' wartet'} auf uns! 🃏`);
  if (ne) { const dl = diffDays(today(), ne.exam); if (dl <= 21) L.push(`Noch ${dl} Tage bis ${ne.name} – machen wir einen Probetest? 🎯`); }
  const open = QUESTS.map((q, i) => ({ q, ok: v[i] >= q.goal() })).filter(x => !x.ok);
  L.push(open.length ? `Heute noch: ${open[0].q.name()} (+${open[0].q.coins} 🪙)` : 'Alle Tagesquests geschafft – du bist großartig! 🌸');
  return L;
}
const PAT_LINES = ['加油! Du schaffst das.', 'Kleine Schritte, großer Garten. 🌱', 'Noch eine Karte? Nur eine! 🃏', 'Ich glaube an dich! 💗', 'Pause ist auch Training. 🍵', 'Wissen wächst wie Bambus: erst unsichtbar, dann ganz schnell. 🎋'];

function plantInfo(pl) {
  const it = SHOP[pl.k] || { e: '❓', n: '?', p: 0 };
  if (!it.grow) return { it, pct: 100, ico: it.e, pts: 0 };
  const pts = activitySince(pl.at), pct = clamp(Math.floor(100 * pts / it.grow), 0, 100);
  return { it, pts, pct, ico: pct >= 100 ? ((SEASON_LOOK[pl.k] || {})[seasonOf()] || it.e) : pct >= 66 ? (it.tree ? '🪴' : '🌿') : pct >= 33 ? '🌱' : '🌰' };
}
const gardenPlants = () => (S.garden ? S.garden.plots : []).map(pl => ({ pl, ...plantInfo(pl) }));

function petCardHTML(compact) {
  const pi = petInfo();
  if (!pi) {
    return `<div class="card${compact ? '' : ' hero'}"><h3>🥚 Adoptiere ein Lern-Haustier</h3><p class="xs muted" style="margin:4px 0 12px">Es schlüpft nach ca. 30 Min Lernen und wächst mit jeder Lernminute, Karte und jedem Test. Lernst du ein paar Tage nicht, wird es traurig – bis du wiederkommst.</p>
      <div class="shop-grid">${Object.entries(PETS).map(([k, p]) => `<button class="shop-it" data-act="pet-adopt" data-k="${k}"><span class="e">${k === 'dragon' ? '🐉' : p.st[1]}</span><b>${p.n} <span class="cn xs">${p.cn}</span></b><span class="xs muted">${p.d}</span></button>`).join('')}</div></div>`;
  }
  const { p, def, si, stage, next, pct, mood } = pi, lines = petLines(pi), acc = (p.acc || []).map(k => SHOP[k] ? SHOP[k].e : '').join('');
  return `<div class="card${compact ? '' : ' hero'}" style="${compact ? '' : 'text-align:center'}">
    <div class="row between"><h3>${esc(p.name)} <span class="xs cn muted">${def.cn}</span></h3><span class="chip ${mood[2] === 'happy' ? 'c-jade' : mood[2] === 'ok' ? 'c-gray' : 'c-pink'}">${mood[0]} ${mood[1]}</span></div>
    <div class="pet-stage"><button class="pet ${mood[2] === 'sad' ? 'sad' : ''}" data-act="pet-pat" style="font-size:${compact ? Math.round(stage[2] * .75) : stage[2]}px" aria-label="${esc(p.name)} streicheln">${def.st[si]}</button>${acc ? `<span class="pet-acc">${acc}</span>` : ''}</div>
    <div class="say" id="pet-say">${esc(lines[0])}</div>
    <div class="row between xs" style="margin:10px 0 4px"><span class="b">${stage[1]}</span><span class="muted">${next ? `${Math.ceil(next[0] - pi.xp)} Lernpunkte bis ${next[1]}` : 'Höchste Stufe erreicht 👑'}</span></div>${bar(pct, 'gold')}
    ${compact ? '' : `<div class="row wrap mt" style="justify-content:center"><button class="btn btn-gold btn-sm" data-act="shop-open" data-cat="pet">🍡 Füttern & Accessoires</button><button class="btn btn-ghost btn-sm" data-act="pet-rename">✏️ Name</button></div>`}</div>`;
}
function questsHTML() {
  const M = dayMaps(), v = questVals(today(), M); let all = true;
  const rows = QUESTS.map((q, i) => { const ok = v[i] >= q.goal(); if (!ok) all = false; return `<div class="quest ${ok ? 'ok' : ''}"><span>${ok ? '✅' : q.ico}</span><div class="grow"><div class="row between sm"><span class="b">${q.name()}</span><span class="xs muted">${Math.min(v[i], q.goal())}/${q.goal()} · +${q.coins} 🪙</span></div>${bar(100 * v[i] / q.goal(), ok ? '' : 'gold')}</div></div>`; }).join('');
  return `<div class="stack" style="gap:8px">${rows}<div class="xs ${all ? 'jade-t b' : 'muted'}">${all ? `🎉 Alle Quests geschafft: +${QUEST_ALL} 🪙 Bonus` : `Alle drei geschafft = +${QUEST_ALL} 🪙 Bonus`}</div></div>`;
}
function uniGarden() {
  const g = G(), c = coins(), L = levelInfo(), idle = idleDays(), thirsty = idle >= 3 && idle < 99;
  const plants = gardenPlants(), bloom = plants.filter(x => x.it.grow && x.pct >= 100).length, growing = plants.filter(x => x.it.grow && x.pct < 100).length;
  const tiles = Array.from({ length: g.slots }, (_, i) => {
    const x = plants.find(y => y.pl.slot === i);
    if (!x) return `<button class="g-tile empty" data-act="g-slot" data-i="${i}" aria-label="Freies Feld bepflanzen">＋</button>`;
    const sz = x.it.grow ? (x.pct >= 100 ? (x.it.tree ? 42 : 36) : 24 + Math.round(x.pct / 10)) : 34;
    return `<button class="g-tile ${thirsty && x.it.grow ? 'thirsty' : ''} ${x.it.rare || x.it.token ? 'rare' : ''} ${x.it.grow && x.pct >= 100 && isStar(x.pl.k) ? 'star' : ''}" data-act="g-slot" data-i="${i}" title="${esc(x.it.n)}${x.it.grow ? ' · ' + x.pct + ' %' : ''}"><span class="g-ico" style="font-size:${sz}px;animation-delay:-${(i * .7) % 4}s">${x.ico}</span>${x.it.grow && x.pct < 100 ? `<i class="g-bar"><b style="width:${x.pct}%"></b></i>` : ''}${x.it.grow && x.pct >= 100 && !x.pl.claimed ? '<em class="g-claim">✨</em>' : ''}</button>`;
  }).join('');
  const nextCost = 60 + ((g.slots - 12) / 6) * 60;
  return `<div class="grid g2">
      ${petCardHTML(false)}
      <div class="card">
        <div class="row between"><h3>🪙 ${c} Münzen</h3><button class="btn btn-gold btn-sm" data-act="shop-open" data-cat="">🛍 Shop</button></div>
        <div class="row" style="gap:10px;margin:10px 0 4px"><span class="seal" style="font-size:12px">${L.cn}</span><div class="grow"><div class="row between xs"><b>Level ${L.lv} · ${L.title}</b><span class="muted">noch ${L.need} 🪙 Erfahrung</span></div>${bar(L.pct)}</div></div>
        <h4 class="mt2" style="margin-bottom:8px">📜 Tagesquests</h4>${questsHTML()}
      </div></div>
    <div class="card">
      <div class="row between wrap"><h3 class="cn">🏯 Mein Zen-Garten 禅园</h3><div class="row wrap" style="gap:6px"><span class="chip c-pink">🌸 ${bloom} in Blüte</span><span class="chip c-jade">🌱 ${growing} wachsen</span>${g.slots < 30 ? `<button class="btn btn-ghost btn-sm" data-act="g-expand">+6 Felder · ${nextCost} 🪙</button>` : ''}</div></div>
      <div class="row wrap mt" style="gap:6px"><span class="chip c-jade cn">${SEASONS[seasonOf()].cn} ${SEASONS[seasonOf()].n}</span><span class="xs muted">${SEASONS[seasonOf()].tip}</span></div>
      ${thirsty ? `<div class="note-box nb-pink mt">🥀 Dein Garten ist durstig – ${idle} Tage ohne Lernen. Schon 10 Minuten bringen ihn wieder zum Leuchten.</div>` : ''}
      <div class="g-wrap mt season-${seasonOf()}">${seasonFx(seasonOf())}<div class="g-grid">${tiles}</div></div>
      <p class="xs muted mt">Tippe auf ein freies Feld, um zu pflanzen. Pflanzen wachsen nur mit Lernpunkten, die du <b>nach</b> dem Pflanzen sammelst (1 Min Lernen = 1 Punkt, Karte = ½, Testpunkt = 2). Ausgewachsene Pflanzen ✨ kannst du einmal ernten: +50 % des Preises zurück.</p></div>
    ${weekChallengeHTML()}
    <div class="card flat"><h4>Wie verdiene ich Münzen? 🪙</h4><div class="row wrap mt" style="gap:6px"><span class="chip c-gray">⏱️ 1 Min Lernzeit = 1</span><span class="chip c-gray">🃏 Karte wiederholt = 2</span><span class="chip c-gray">🎯 Testpunkt = 3 (+10 ab 80 %)</span><span class="chip c-gray">📜 Tagesquests = 10–15</span><span class="chip c-gray">✨ Ernte = 50 % zurück (Saison-Star ×2)</span><span class="chip c-gray">🐲 Prüfungsdrache besiegt = ${BOSS_REWARD}</span></div>
      <p class="xs muted mt">Münzen werden aus deinen echten Lerndaten berechnet – auch deine bisherige Lernzeit zählt schon. Mogeln geht nicht, Backups funktionieren automatisch mit.</p></div>`;
}
function gardenDash() {
  const g = S.garden, pi = petInfo(), plants = gardenPlants(), bloom = plants.filter(x => x.it.grow && x.pct >= 100).length;
  const mini = plants.slice(0, 10).map(x => `<span style="font-size:20px">${x.ico}</span>`).join('');
  const boss = activeBosses().find(b => !b.dead);
  return `${boss ? bossCardHTML(boss, true) : ''}<div class="grid g2">
    ${pi ? petCardHTML(true) : `<div class="card hero"><h3>🥚 Dein Lern-Haustier wartet</h3><p class="xs muted" style="margin:4px 0 10px">Adoptiere einen Koi, Drachen, Panda … – er wächst mit jeder Lernminute.</p><button class="btn btn-gold btn-sm" data-act="uni-tab" data-tab="garden">Jetzt aussuchen</button></div>`}
    <div class="card"><div class="row between"><h3>🌱 Lerngarten</h3><span class="chip c-gold">${coins()} 🪙</span></div>
      <div class="row wrap" style="gap:4px;margin:8px 0">${mini || '<span class="xs muted">Noch nichts gepflanzt.</span>'}${g && plants.length > 10 ? `<span class="xs muted">+${plants.length - 10}</span>` : ''}</div>
      <div class="xs muted" style="margin-bottom:8px">${bloom} in Blüte · Level ${levelInfo().lv}</div>${questsHTML()}
      <button class="btn btn-jade btn-sm mt" data-act="uni-tab" data-tab="garden">Zum Garten →</button></div></div>`;
}

/* Aktionen Garten */
A['pet-adopt'] = d => {
  const def = PETS[d.k]; if (!def) return;
  openModal({
    title: `${d.k === 'dragon' ? '🐉' : def.st[1]} ${def.n} adoptieren`, okText: 'Adoptieren 🥚',
    body: `<p class="sm muted">${esc(def.d)}</p><label class="f mt">Name</label><input type="text" name="name" maxlength="20" value="${esc(def.n)}" autofocus>`,
    onOk: f => { const g = G(); g.pet = { kind: d.k, name: f.name.value.trim().slice(0, 20) || def.n, at: Date.now(), fedOn: '', acc: [] }; g.u = Date.now(); save(); render(); toast('Willkommen, ' + g.pet.name + '! Lern ein bisschen, dann schlüpft es. 🥚'); }
  });
};
A['pet-rename'] = () => {
  const p = G().pet; if (!p) return;
  openModal({ title: 'Name ändern', body: `<input type="text" name="name" maxlength="20" value="${esc(p.name)}" autofocus>`, onOk: f => { p.name = f.name.value.trim().slice(0, 20) || p.name; G().u = Date.now(); save(); render(); } });
};
A['pet-pat'] = (d, el) => {
  const pi = petInfo(); if (!pi) return;
  floatEmoji(el, pi.mood[2] === 'sad' ? '💧' : '💗', 4);
  const all = [...petLines(pi), ...PAT_LINES], s = $('#pet-say');
  if (s) s.textContent = all[Math.floor(Math.random() * all.length)];
  try { navigator.vibrate && navigator.vibrate(20); } catch (_) { }
};
A['g-slot'] = d => {
  const g = G(), i = +d.i, pl = g.plots.find(x => x.slot === i);
  if (!pl) { openShop('place', i); return; }
  const x = plantInfo(pl), ripe = x.it.grow && x.pct >= 100;
  openModal({
    title: `${x.ico} ${esc(x.it.n)}`, noFoot: true,
    body: `<p class="sm muted">${esc(x.it.d || '')}</p>
      ${x.it.grow && isStar(pl.k) ? `<p class="xs gold-t b">⭐ Saison-Star im ${SEASONS[seasonOf()].n}: doppelte Ernte!</p>` : ''}
      ${x.it.grow ? `<div class="row between xs mt"><span>${ripe ? 'Voll erblüht 🌸' : `Wachstum: ${Math.floor(x.pts)} / ${x.it.grow} Lernpunkte`}</span><b>${x.pct} %</b></div>${bar(x.pct)}${ripe ? '' : `<p class="xs muted mt">Noch ca. ${Math.ceil(x.it.grow - x.pts)} Minuten lernen (oder Karten & Tests).</p>`}` : ''}
      <p class="xs faint mt">Gepflanzt am ${fmtDate(dkey(new Date(pl.at)))}</p>
      <div class="row wrap mt2">${ripe && !pl.claimed ? `<button type="button" class="btn btn-gold" data-act="g-harvest" data-id="${pl.id}">✨ Ernten (+${Math.round(x.it.p * .5) * (isStar(pl.k) ? 2 : 1)} 🪙${isStar(pl.k) ? ' · Saison ×2' : ''})</button>` : ''}
        <button type="button" class="btn btn-danger" data-act="g-remove" data-id="${pl.id}">Entfernen</button><button type="button" class="btn btn-ghost" data-act="modal-close">Schließen</button></div>`
  });
};
A['g-harvest'] = (d, el) => {
  const g = G(), pl = g.plots.find(x => x.id === d.id); if (!pl || pl.claimed) return;
  const x = plantInfo(pl); if (!x.it.grow || x.pct < 100) return;
  const gain = Math.round(x.it.p * .5) * (isStar(pl.k) ? 2 : 1); pl.claimed = true; g.bonus = (g.bonus || 0) + gain; g.u = Date.now();
  floatEmoji(el, '🪙', 6); save(); closeModal(); render(); toast(`+${gain} 🪙 geerntet – ${x.it.n} blüht weiter 🌸`);
};
A['g-remove'] = d => {
  const g = G(); closeModal();
  confirmBox('Diese Pflanze/Deko entfernen? Sie wird nicht erstattet.', 'Entfernen', () => { g.plots = g.plots.filter(x => x.id !== d.id); g.u = Date.now(); save(); render(); });
};
A['g-expand'] = () => {
  const g = G(), cost = 60 + ((g.slots - 12) / 6) * 60;
  if (coins() < cost) { toast(`Dafür brauchst du ${cost} 🪙 – noch ${cost - coins()} sammeln.`); return; }
  g.spent += cost; g.slots = Math.min(30, g.slots + 6); g.u = Date.now(); save(); render(); toast('Dein Garten ist gewachsen 🌿');
};
A['shop-open'] = d => openShop(d.cat || 'all', null);
function openShop(mode, slot) {
  const c = coins(), cats = mode === 'place' ? ['rare', 'bookdeco', 'season', 'plant', 'deco'] : mode === 'pet' ? ['treat', 'acc'] : ['rare', 'bookdeco', 'season', 'plant', 'deco', 'treat', 'acc'];
  const names = { rare: '💎 Selten (Belohnung der Wochen-Challenge)', bookdeco: '📚 Lese-Belohnungen (je ausgelesenem Buch)', season: `${SEASONS[seasonOf()].cn} Nur im ${SEASONS[seasonOf()].n}`, plant: '🌱 Pflanzen (wachsen beim Lernen)', deco: '🏮 Deko (sofort)', treat: '🍡 Leckerli fürs Haustier', acc: '🎀 Accessoires' };
  const pet = S.garden && S.garden.pet;
  const sec = k => `<h4 class="mt">${names[k]}</h4><div class="shop-grid mt">${Object.entries(SHOP).filter(([, it]) => it.cat === k && (k !== 'season' || it.season === seasonOf())).map(([id, it]) => {
    if (it.rare || it.token) { const free = it.token ? it.token(id) : rareFree(id); return `<button type="button" class="shop-it ${free > 0 ? 'rare' : ''}" data-act="shop-buy" data-k="${id}" data-slot="${slot == null ? '' : slot}" ${free > 0 ? '' : 'disabled'}><span class="e">${free > 0 ? it.e : '🔒'}</span><b>${free > 0 ? it.n : '???'}</b><span class="xs ${free > 0 ? 'gold-t b' : 'muted'}">${free > 0 ? free + '× verfügbar' : it.token ? 'Buch auslesen' : 'Wochen-Challenge'}</span></button>`; }
    const owned = it.cat === 'acc' && pet && (pet.acc || []).includes(id), need = (it.cat === 'treat' || it.cat === 'acc') && !pet;
    return `<button type="button" class="shop-it" data-act="shop-buy" data-k="${id}" data-slot="${slot == null ? '' : slot}" ${c < it.p || owned || need ? 'disabled' : ''}><span class="e">${it.e}</span><b>${it.n}</b><span class="xs gold-t b">${owned ? 'getragen ✓' : it.p + ' 🪙'}</span>${it.grow ? `<span class="xs muted">${it.grow} Lernpunkte</span>` : ''}</button>`;
  }).join('')}</div>`;
  openModal({
    wide: true, noFoot: true, title: `🛍 ${mode === 'place' ? 'Was soll hier hin?' : 'Garten-Shop'} · ${c} 🪙`,
    body: `${mode !== 'place' && !(S.garden && S.garden.plots.length) ? '<p class="xs muted">Pflanzen und Deko setzt du, indem du im Garten auf ein freies Feld tippst.</p>' : ''}${cats.map(sec).join('')}`
  });
}
A['shop-buy'] = (d, el) => {
  const it = SHOP[d.k], g = G(); if (!it) return;
  if (coins() < it.p) { toast('Nicht genug Münzen – lern noch ein bisschen 🌱'); return; }
  if (it.token && it.token(d.k) <= 0) { toast('Lies ein Buch zu Ende, um das freizuschalten 📚'); return; }
  if (it.cat === 'rare' && rareFree(d.k) <= 0) { toast('Diese seltene Pflanze gibt es nur für eine perfekte Woche 🏆'); return; }
  if (it.cat === 'season' && it.season !== seasonOf()) { toast('Nur in seiner Jahreszeit erhältlich.'); return; }
  if (['plant', 'deco', 'season', 'rare', 'bookdeco'].includes(it.cat)) {
    let slot = d.slot === '' ? -1 : +d.slot;
    if (slot < 0 || g.plots.some(x => x.slot === slot)) { slot = Array.from({ length: g.slots }, (_, i) => i).find(i => !g.plots.some(x => x.slot === i)); }
    if (slot == null || slot < 0) { toast('Kein freies Feld – erweitere deinen Garten.'); return; }
    g.plots.push({ id: uid(), slot, k: d.k, at: Date.now() });
    if (it.token) { g.bookUsed = g.bookUsed || {}; g.bookUsed[d.k] = (g.bookUsed[d.k] || 0) + 1; }
    if (it.cat === 'rare') { g.rareUsed = g.rareUsed || {}; g.rareUsed[d.k] = (g.rareUsed[d.k] || 0) + 1; }
    toast(it.grow ? `${it.e} gepflanzt – wächst mit deinen nächsten ${it.grow} Lernpunkten` : `${it.e} ${it.n} aufgestellt`);
  } else if (it.cat === 'treat') {
    if (!g.pet) return; g.pet.fedOn = today(); toast(`${g.pet.name} liebt ${it.n}! ${it.e}💗`);
  } else if (it.cat === 'acc') {
    if (!g.pet) return; g.pet.acc = [...new Set([...(g.pet.acc || []), d.k])]; toast(`${g.pet.name} trägt jetzt: ${it.e}`);
  }
  g.spent += it.p; g.u = Date.now(); floatEmoji(el, it.e, 3); save(); closeModal(); render();
};

/* Neue Siegel */
ACH.push(
  { id: 'gbloom', cn: '花开', tier: 'pink', name: 'Erste Blüte', desc: 'Eine Pflanze im Lerngarten voll erblüht', msg: 'Dein Fleiß trägt Blüten. 🌸', val: () => gardenPlants().filter(x => x.it.grow && x.pct >= 100).length, goal: 1 },
  { id: 'gpet', cn: '成龙', tier: 'gold', name: 'Haustier erwachsen', desc: 'Dein Haustier hat die Stufe „Erwachsen“ erreicht', msg: 'Aus dem kleinen Ei ist etwas Großes geworden.', val: () => { const p = petInfo(); return p ? p.si : 0; }, goal: 3 },
  { id: 't10', cn: '应试', tier: 'jade', name: '10 Probetests', desc: '10 Probetests abgeschlossen', msg: 'Prüfungsangst? Nicht mit dir.', val: () => (S.tests || []).length, goal: 10 },
  { id: 't100', cn: '满分', tier: 'red', name: 'Volle Punktzahl', desc: 'Probetest (ab 10 Fragen) mit 100 %', msg: 'Fehlerfrei – Klausur kann kommen!', val: () => (S.tests || []).filter(t => t.pct === 100 && t.n >= 10).length, goal: 1 }
);

/* =====================  JAHRESZEITEN im Garten  ===================== */
const SEASONS = {
  spring: { n: 'Frühling', cn: '春', fx: ['🌸', '🌸', '🌸'], tip: 'Die Kirschbäume blühen – Hanami-Zeit! Kirschbäume ernten jetzt doppelt.' },
  summer: { n: 'Sommer', cn: '夏', fx: ['✨', '🦋', '✨'], tip: 'Glühwürmchen und Pfirsiche – Pfirsichbäume tragen Früchte und ernten doppelt.' },
  autumn: { n: 'Herbst', cn: '秋', fx: ['🍂', '🍁', '🍂'], tip: 'Der Ahorn färbt sich rot – Ahorn ernten jetzt doppelt. Zeit fürs Mondfest 🎑' },
  winter: { n: 'Winter', cn: '冬', fx: ['❄️', '❄️', '❄️'], tip: 'Schnee im Zen-Garten. Kiefer und Bambus bleiben grün und ernten doppelt. Bald ist Neujahr 🧧' }
};
const seasonOf = (d = new Date()) => ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][d.getMonth()];
// Wie sehen ausgewachsene Bäume in welcher Jahreszeit aus? Und welche sind „Saison-Star“ (doppelte Ernte)?
const SEASON_LOOK = {
  sakura: { spring: '🌸', summer: '🌳', autumn: '🌳', winter: '🌳' },
  maple: { spring: '🌳', summer: '🌳', autumn: '🍁', winter: '🌳' },
  peach: { spring: '🌸', summer: '🍑', autumn: '🌳', winter: '🌳' }
};
const SEASON_STAR = { spring: ['sakura', 'tulip', 'lotus'], summer: ['peach', 'sun', 'hibis'], autumn: ['maple', 'chrys'], winter: ['pine', 'bamboo', 'bonsai'] };
const isStar = k => (SEASON_STAR[seasonOf()] || []).includes(k);
Object.assign(SHOP, {
  koinobori: { e: '🎏', n: 'Koinobori', p: 60, cat: 'season', season: 'spring', d: 'Karpfen-Fahnen – nur im Frühling erhältlich.' },
  bee: { e: '🐝', n: 'Bienen', p: 25, cat: 'season', season: 'spring', d: 'Summen durch die Blüten – nur im Frühling.' },
  fireworks: { e: '🎆', n: 'Sommerfest-Feuerwerk', p: 80, cat: 'season', season: 'summer', d: 'Hanabi! Nur im Sommer erhältlich.' },
  melon: { e: '🍉', n: 'Wassermelone', p: 20, cat: 'season', season: 'summer', d: 'Erfrischung – nur im Sommer.' },
  tsukimi: { e: '🎑', n: 'Mondfest', p: 80, cat: 'season', season: 'autumn', d: 'Mondschau zum Mittherbstfest – nur im Herbst.' },
  shroom: { e: '🍄', n: 'Herbstpilze', p: 25, cat: 'season', season: 'autumn', d: 'Nur im Herbst zu finden.' },
  snowman: { e: '⛄', n: 'Schneemann', p: 40, cat: 'season', season: 'winter', d: 'Nur im Winter erhältlich.' },
  hongbao: { e: '🧧', n: 'Neujahrs-Glück', p: 80, cat: 'season', season: 'winter', d: '红包 zum chinesischen Neujahr – nur im Winter.' }
});
function seasonFx(se) {
  return `<div class="g-fx" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => `<i style="left:${(i * 11 + 4) % 100}%;animation-delay:-${(i * 1.7) % 9}s;animation-duration:${8 + (i % 4) * 2}s">${SEASONS[se].fx[i % 3]}</i>`).join('')}</div>`;
}

/* =====================  WOCHEN-CHALLENGE & SELTENE PFLANZEN  ===================== */
// Aktiver Tag = mind. 10 Min gelernt ODER 10 Karten wiederholt ODER ein Probetest
const RARE = ['r_jade', 'r_gold', 'r_clover', 'r_lucky', 'r_lingzhi', 'r_rice'];
Object.assign(SHOP, {
  r_jade: { e: '💮', n: 'Jade-Blüte', p: 0, cat: 'rare', rare: 1, d: 'Selten! Nur für eine perfekte Lernwoche.' },
  r_gold: { e: '🏵️', n: 'Goldene Chrysantheme', p: 0, cat: 'rare', rare: 1, d: 'Selten! Ein Zeichen für Ausdauer.' },
  r_clover: { e: '🍀', n: 'Glücksklee', p: 0, cat: 'rare', rare: 1, d: 'Selten! Bringt Glück in der Klausur.' },
  r_lucky: { e: '🎍', n: 'Glücksbambus', p: 0, cat: 'rare', rare: 1, d: 'Selten! Neujahrsbambus für Wachstum.' },
  r_lingzhi: { e: '🍄', n: 'Lingzhi-Pilz', p: 0, cat: 'rare', rare: 1, d: 'Selten! Der Pilz der Unsterblichkeit 灵芝.' },
  r_rice: { e: '🌾', n: 'Goldreis', p: 0, cat: 'rare', rare: 1, d: 'Selten! Eine reiche Ernte an Wissen.' }
});
const weekIdx = ws => Math.floor(diffDays('2024-01-01', ws) / 7);
const rareOfWeek = ws => RARE[((weekIdx(ws) % RARE.length) + RARE.length) % RARE.length];
function activeDaySet() {
  const M = dayMaps(), set = new Set();
  Object.keys(M.st).forEach(d => { if (M.st[d] >= 600) set.add(d); });
  Object.keys(M.rv).forEach(d => { if (M.rv[d] >= 10) set.add(d); });
  Object.keys(M.td).forEach(d => set.add(d));
  return set;
}
function rareUnlocked() {
  const act = activeDaySet(), weeks = new Set([...act].map(weekStart)), cnt = {};
  weeks.forEach(ws => { if (weekDays(ws).every(d => act.has(d))) { const k = rareOfWeek(ws); cnt[k] = (cnt[k] || 0) + 1; } });
  return cnt;
}
const rareFree = k => (rareUnlocked()[k] || 0) - ((S.garden && S.garden.rareUsed && S.garden.rareUsed[k]) || 0);
function weekChallengeHTML() {
  const ws = weekStart(today()), act = activeDaySet(), t = today(), k = rareOfWeek(ws), it = SHOP[k];
  const days = weekDays(ws), done = days.filter(d => act.has(d)).length, missed = days.some(d => d < t && !act.has(d)), won = done === 7;
  const nextK = rareOfWeek(addKey(ws, 7));
  return `<div class="card ${won ? 'accent-gold' : ''}"><div class="row between wrap"><h3>🏆 Wochen-Challenge</h3><span class="chip c-gold">Belohnung: ${it.e} ${it.n} (selten)</span></div>
    <p class="xs muted" style="margin:4px 0 10px">Sei an <b>allen 7 Tagen</b> dieser Woche aktiv (10 Min lernen, 10 Karten oder 1 Probetest) und du bekommst eine seltene Pflanze, die es sonst nirgends gibt.</p>
    <div class="wk-dots">${days.map((d, i) => `<span class="${act.has(d) ? 'ok' : d < t ? 'miss' : d === t ? 'now' : ''}" title="${DAYS_LONG[i]}">${act.has(d) ? '✓' : d < t ? '✗' : DAYS[i]}</span>`).join('')}</div>
    <p class="sm mt ${won ? 'gold-t b' : missed ? 'pink-t' : ''}">${won ? `🎉 Geschafft! ${it.e} ${it.n} liegt im Shop unter „💎 Selten“ für dich bereit.` : missed ? `Diese Woche ist ein Tag verpasst – nächste Woche wartet ${SHOP[nextK].e} ${SHOP[nextK].n}.` : `${done}/7 Tage · ${days.includes(t) && !act.has(t) ? 'Heute noch aktiv werden!' : 'Weiter so!'}`}</p></div>`;
}

/* =====================  PRÜFUNGS-BOSS  ===================== */
// Der Prüfungsdrache erscheint an den Puffertagen vor der Klausur (Puffertage des Moduls, sonst 3 Tage).
// Jeder richtige Testpunkt in diesem Modul = 10 Schaden.
const BOSS_DAYS_DEFAULT = 3, BOSS_REWARD = 100;
const bossDays = m => (m.buffer | 0) > 0 ? Math.min(m.buffer | 0, 30) : BOSS_DAYS_DEFAULT;
const bossHp = m => { const n = modCards(m.id).length + modQs(m.id).length; return 100 + 3 * Math.min(n, 50); }; // 100–250 HP ≈ 10–25 richtige Antworten
function bossFor(m) {
  if (!m || !m.exam || m.kind === 'lang') return null;
  const days = bossDays(m), dl = diffDays(today(), m.exam); if (dl < 0 || dl > days) return null;
  const g = G(); g.bosses = g.bosses || {}; const key = m.id + '|' + m.exam, start = addKey(m.exam, -days);
  let b = g.bosses[key];
  if (!b) { b = g.bosses[key] = { mod: m.id, exam: m.exam, start, hp: bossHp(m) }; g.u = Date.now(); save(); }
  else if (b.start !== start && !bossState(b).dead) { b.start = start; b.hp = bossHp(m); g.u = Date.now(); save(); } // Puffertage geändert / ältere Version
  return bossState(b);
}
function bossState(b) {
  ensurePlus(); let pts = 0;
  S.tests.forEach(t => { if (t.date < b.start || t.date > b.exam) return; pts += t.byMod ? (t.byMod[b.mod] || 0) : (t.mod === b.mod ? t.score : 0); });
  const dmg = Math.round(pts * 10);
  return { ...b, dmg, left: Math.max(0, b.hp - dmg), pct: clamp(Math.round(100 * (b.hp - dmg) / b.hp), 0, 100), dead: dmg >= b.hp, m: modById(b.mod) };
}
const activeBosses = () => S.modules.map(bossFor).filter(Boolean);
const bossesBeaten = () => Object.values((S.garden && S.garden.bosses) || {}).map(bossState).filter(b => b.dead);
const bossByMod = id => activeBosses().find(b => b.mod === id && !b.dead);
function bossTaunt(b) {
  const cs = modCards(b.mod); const c = cs.length ? cs[Math.floor(Math.random() * cs.length)] : null;
  const L = [c ? `Weißt du überhaupt, was „${c.front.replace(/\?$/, '')}“ bedeutet? 🔥` : 'Hah! Ohne Karten kannst du mich nicht besiegen! 🔥', 'Deine Klausur gehört MIR! 🐲', 'Nur ein Probetest kann mich aufhalten …'];
  return L[Math.floor(Math.random() * L.length)];
}
function bossCardHTML(b, compact) {
  const dl = diffDays(today(), b.exam), name = b.m ? b.m.name : 'Klausur';
  if (b.dead) return `<div class="card boss dead"><div class="row between wrap"><h3>🏆 Prüfungsdrache besiegt!</h3><span class="chip c-gold">+${BOSS_REWARD} 🪙</span></div><p class="sm muted">Der Drache von <b>${esc(name)}</b> ist geschlagen – du bist bereit für die Klausur in ${dl} Tag${dl === 1 ? '' : 'en'}. 加油!</p></div>`;
  return `<div class="card boss"><div class="row" style="gap:14px;align-items:center">
      <div class="boss-ico ${b.pct < 30 ? 'weak' : ''}">🐲</div>
      <div class="grow" style="min-width:0"><div class="row between wrap"><h3>Prüfungsdrache <span class="cn xs">考龙</span> · ${esc(name)}</h3><span class="chip c-pink">${dl === 0 ? 'Klausur heute!' : `Puffertag · Klausur in ${dl} T`}</span></div>
        <div class="row between xs" style="margin:6px 0 3px"><b>❤️ ${b.left} / ${b.hp} HP</b><span class="muted">1 richtiger Testpunkt = 10 Schaden · Sieg: +${BOSS_REWARD} 🪙</span></div>
        <div class="bar boss-hp"><i style="width:${b.pct}%"></i></div>
        ${compact ? '' : `<p class="xs muted" style="margin-top:6px">„${esc(bossTaunt(b))}“</p>`}</div></div>
    <button class="btn btn-pink mt" data-act="boss-fight" data-id="${b.mod}">⚔️ Angreifen (Probetest)</button></div>`;
}
A['boss-fight'] = d => { testCfg.mod = d.id; startQuiz({ ...testCfg, mod: d.id, n: Math.max(testCfg.n, 10) }); };

/* =====================  HAUSTIER AM FOKUS-TIMER  ===================== */
function petFocusHTML(size) {
  const pi = S.garden && S.garden.pet ? petInfo() : null;
  if (!pi) return size === 'sm' ? '' : '<div class="pet-focus idle"><span class="xs muted">🥚 Adoptiere im Lerngarten ein Haustier – es lernt dann hier neben der Uhr mit dir.</span></div>';
  const t = S.timer, run = !!t.startedAt, focus = t.phase === 'focus', asleep = pi.p.asleep && !run, nm = esc(pi.p.name);
  let cls, badge, txt;
  if (asleep) { cls = 'sleep'; badge = '💤'; txt = `${nm} ist eingeschlafen, weil die Session abgebrochen wurde … Starte eine neue, um es zu wecken.`; }
  else if (run && focus && S.timer.bookId) { cls = 'study'; badge = '📚'; txt = `${nm} liest mit dir · <b data-petlive>+${Math.floor(tElapsed() / 60)}</b> Min`; }
  else if (run && focus) { cls = 'study'; badge = '📖'; txt = `${nm} lernt mit dir · <b data-petlive>+${Math.floor(tElapsed() / 60)}</b> Lernpunkte`; }
  else if (!focus) { cls = 'break'; badge = '🍵'; txt = `${nm} macht Pause mit dir.`; }
  else if (tElapsed() > 0) { cls = 'wait'; badge = '⏸'; txt = `${nm} wartet, bis du weitermachst.`; }
  else { cls = 'idle'; badge = '✨'; txt = `${nm} sitzt neben der Uhr – drück Start!`; }
  return `<div class="pet-focus ${cls} ${size === 'sm' ? 'sm' : ''}"><span class="pf-pet" id="pf-pet">${pi.def.st[pi.si]}<i class="pf-badge">${badge}</i></span><span class="xs">${txt}</span></div>`;
}
{
  const tb = timerBlock; timerBlock = size => tb(size) + petFocusHTML(size);
  const petSet = v => { const p = S.garden && S.garden.pet; if (p && !!p.asleep !== v) { p.asleep = v; S.garden.u = Date.now(); } };
  const st0 = tStart; tStart = () => { petSet(false); st0(); };
  const dn0 = tDone; tDone = () => { const t = S.timer; if (t.mode === 'pomodoro' && t.phase === 'focus' && tRemaining() > 1) petSet(true); dn0(); };
  const rs0 = tReset; tReset = () => { if (S.timer.phase === 'focus' && tElapsed() >= 30) petSet(true); rs0(); };
  const cp0 = tComplete; tComplete = () => { const wasFocus = S.timer.phase === 'focus'; cp0(); if (wasFocus && S.garden && S.garden.pet) setTimeout(() => { floatEmoji($('#pf-pet'), '💗', 5); }, 60); };
  setInterval(() => { if (S && S.timer && S.timer.startedAt && S.timer.phase === 'focus') $$('[data-petlive]').forEach(n => { n.textContent = '+' + Math.floor(tElapsed() / 60); }); }, 1000);
}

ACH.push(
  { id: 'boss1', cn: '屠龙', tier: 'red', name: 'Drachenbezwinger:in', desc: 'Einen Prüfungsdrachen besiegt', msg: 'Der Prüfungsdrache liegt am Boden. Die Klausur kann kommen!', val: () => bossesBeaten().length, goal: 1 },
  { id: 'rare1', cn: '稀有', tier: 'gold', name: 'Perfekte Woche', desc: 'Wochen-Challenge geschafft (7/7 Tage)', msg: 'Sieben Tage am Stück – eine seltene Pflanze gehört dir.', val: () => Object.values(rareUnlocked()).reduce((a, n) => a + n, 0), goal: 1 }
);
