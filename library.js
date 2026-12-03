/* =====================================================================
   Sakura & Jade – Bibliothek 书房
   Bücherregal, Lesefortschritt, Lese-Challenge, Lese-Serie, Zitate, Statistik.
   Komplett offline: alle Daten bleiben auf dem Gerät.
   ===================================================================== */

const BOOK_STATUS = { reading: ['📖', 'Lese ich'], caught: ['⏳', 'Aufgeholt'], want: ['🔖', 'Wunschliste'], done: ['✅', 'Gelesen'], dnf: ['⏸', 'Abgebrochen'] };
const BOOK_FORMAT = { book: '📕 Buch', ebook: '📱 E-Book', audio: '🎧 Hörbuch', webtoon: '🌀 Webtoon' };
const isWT = b => !!b && b.format === 'webtoon';
const EP_PAGES = 5; // 1 Webtoon-Folge zählt wie 5 Seiten fürs Tagesziel
const posLabel = b => b.format === 'audio' ? '(%)' : isWT(b) ? 'Folge' : 'Seite';
const SPINE_COLORS = ['#8E3B46', '#3B7A57', '#2E4A7D', '#B5651D', '#6B4E9B', '#C95169', '#4A6B5D', '#9C7A2B', '#5B86B8', '#7A3E2E'];
const strHash = s => [...String(s || '')].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7);
const spineColor = b => (b.color && /^#[0-9a-f]{6}$/i.test(b.color)) ? b.color : SPINE_COLORS[strHash(b.title) % SPINE_COLORS.length];
const unitOf = b => b.format === 'audio' ? '%' : isWT(b) ? 'Ep.' : 'S.';
const totalOf = b => b.format === 'audio' ? 100 : (+b.pages || 0);
const bookPct = b => { const t = totalOf(b); return b.status === 'done' ? 100 : t ? clamp(Math.round(100 * (+b.page || 0) / t), 0, 100) : 0; };
const stars = n => n ? '★'.repeat(n) + '☆'.repeat(5 - n) : '';
function ensureBooks() { if (!Array.isArray(S.books)) S.books = []; if (!Array.isArray(S.readLog)) S.readLog = []; }
const bookById = id => (S.books || []).find(b => b.id === id);
const logWT = l => isWT(bookById(l.bookId));
function readPagesOn(date) { ensureBooks(); return S.readLog.reduce((a, l) => a + (l.date === date && !logWT(l) ? (+l.pages || 0) : 0), 0); }
function readEpsOn(date) { ensureBooks(); return S.readLog.reduce((a, l) => a + (l.date === date && logWT(l) ? (+l.pages || 0) : 0), 0); }
const readAmountOn = date => readPagesOn(date) + EP_PAGES * readEpsOn(date);
function readStreak() {
  ensureBooks(); const days = new Set(S.readLog.filter(l => l.pages > 0).map(l => l.date));
  let n = 0, k = today(); if (!days.has(k)) k = addKey(k, -1);
  while (days.has(k) && n < 3650) { n++; k = addKey(k, -1); }
  return n;
}
function bestReadStreak() {
  ensureBooks(); const ds = [...new Set(S.readLog.filter(l => l.pages > 0).map(l => l.date))].sort(); let best = 0, cur = 0, prev = '';
  ds.forEach(d => { cur = prev && addKey(prev, 1) === d ? cur + 1 : 1; best = Math.max(best, cur); prev = d; });
  return best;
}
const yearNow = () => today().slice(0, 4);
// jede abgeschlossene Lektüre zählt – auch frühere Durchgänge bei Büchern, die du nochmal liest
const finishes = b => [...(Array.isArray(b.history) ? b.history : []), ...(b.status === 'done' && b.finished ? [b.finished] : [])];
const doneIn = y => (S.books || []).filter(b => !isWT(b)).flatMap(b => finishes(b).filter(d => String(d).startsWith(y)).map(d => ({ ...b, finished: d })));
const pagesIn = prefix => (S.readLog || []).filter(l => l.date.startsWith(prefix) && !logWT(l)).reduce((a, l) => a + (+l.pages || 0), 0);
function ensureReadHabit() { if (!S.habits.some(h => h.auto === 'read')) S.habits.push({ id: 'h-read', name: '📖 Lesen', auto: 'read' }); }

/* ---------- Navigation & Startseite ---------- */
NAV.splice(Math.max(0, NAV.findIndex(n => n[0] === 'work')), 0, ['books', '📖', 'Bibliothek', '书房']);
DASH_WIDGETS.push(['books', '📖 Lesen & Bibliothek']);

let libTab = 'shelf', libFilter = 'all', libQ = '', libSort = 'recent';
VIEWS.books = {
  title: () => '📖 Bibliothek 书房',
  sub: () => 'Bücherregal · Lesefortschritt · Lese-Challenge · Zitate',
  render() {
    ensureBooks();
    const tabs = `<div class="sub-tabs">${[['shelf', '📚', 'Regal'], ['stats', '📈', 'Statistik'], ['quotes', '💬', 'Zitate']].map(([k, i, l]) => `<button class="${libTab === k ? 'on' : ''}" data-act="lib-tab" data-tab="${k}"><span>${i}</span>${l}</button>`).join('')}</div>`;
    return libHero() + tabs + `<div class="stack" style="margin-top:20px">${({ shelf: libShelf, stats: libStats, quotes: libQuotes })[libTab]()}</div>`;
  }
};
A['lib-tab'] = d => { libTab = d.tab; render(); };

function libHero() {
  const y = yearNow(), goal = S.settings.readGoal || 12, done = doneIn(y).length, st = readStreak(), todayP = readAmountOn(today()), dp = S.settings.readDailyPages || 10;
  return `<div class="card hero accent-gold" style="margin-bottom:16px"><div class="row between wrap" style="gap:12px">
    <div class="grow" style="min-width:220px"><div class="xs b gold-t cn">读书 Lese-Challenge ${y}</div>
      <h3 style="font-size:17px;margin:2px 0 8px">${done} von ${goal} Büchern ${done >= goal ? '🏆' : ''}</h3>${bar(100 * done / goal, 'gold')}
      <div class="row wrap mt" style="gap:6px"><span class="chip ${st ? 'c-pink' : 'c-gray'}">🔥 ${st} Tag${st === 1 ? '' : 'e'} Lese-Serie</span><span class="chip ${todayP >= dp ? 'c-jade' : 'c-gray'}" title="1 Webtoon-Folge zählt wie ${EP_PAGES} Seiten">Heute ${todayP}/${dp} Seiten</span>${epsIn(today().slice(0, 7)) ? `<span class="chip c-gray">🌀 ${epsIn(today().slice(0, 7))} Folgen diesen Monat</span>` : ''}<span class="chip c-gray">${pagesIn(today().slice(0, 7))} Seiten diesen Monat</span></div></div>
    <div class="row wrap"><button class="btn btn-gold" data-act="read-log">+ Gelesen</button><button class="btn btn-jade" data-act="book-new">+ Buch</button><button class="icon-btn" data-act="lib-settings" title="Leseziele einstellen" aria-label="Leseziele einstellen">⚙️</button></div></div></div>`;
}

/* ---------- Regal ---------- */
function readingCard(b) {
  const t = totalOf(b), left = Math.max(0, t - (+b.page || 0));
  const recent = S.readLog.filter(l => l.date >= addKey(today(), -13)).reduce((a, l) => a + (+l.pages || 0), 0) / 14;
  const eta = t && recent > 0 && (b.format === 'book' || b.format === 'ebook') ? addKey(today(), Math.ceil(left / recent)) : null;
  return `<div class="card book-now" style="border-left:6px solid ${spineColor(b)}">
    <div class="row" style="gap:12px;align-items:flex-start"><button class="mini-cover" style="background:${spineColor(b)}" data-act="book-open" data-id="${b.id}" aria-label="Details">${esc((b.title || '?').slice(0, 1))}</button>
      <div class="grow" style="min-width:0"><b class="book-t" data-act="book-open" data-id="${b.id}">${esc(b.title)}</b><div class="xs muted">${esc(b.author || '')}${b.format && b.format !== 'book' ? ' · ' + BOOK_FORMAT[b.format] : ''}</div>
        <div class="row between xs" style="margin:8px 0 3px"><span>${t ? `${+b.page || 0} / ${t} ${unitOf(b)}` : `${posLabel(b)} ${+b.page || 0}`}</span><b>${t ? bookPct(b) + ' %' : ''}</b></div>${bar(bookPct(b))}
        <div class="xs muted" style="margin-top:4px">${t ? `noch ${left} ${unitOf(b)}` : isWT(b) ? `laufende Serie${b.releaseDay !== '' && b.releaseDay != null ? ' · neue Folgen ' + DAYS_LONG[+b.releaseDay] + 's' : ''}` : 'Seitenzahl fehlt – beim Bearbeiten eintragen'}${eta ? ` · bei deinem Tempo fertig ca. ${fmtShort(eta)}` : ''}</div></div></div>
    <div class="row wrap mt" style="gap:6px">${isWT(b) ? `<button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="1">+1 Folge</button><button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="3">+3</button>` : b.format === 'audio' ? `<button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="5">+5 %</button><button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="10">+10 %</button>` : `<button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="10">+10 S.</button><button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="25">+25 S.</button>`}<button class="btn btn-jade btn-sm" data-act="read-log" data-id="${b.id}">${posLabel(b)} eintragen</button>${isWT(b) && !totalOf(b) ? `<button class="btn btn-ghost btn-sm" data-act="wt-caught" data-id="${b.id}">⏳ Aufgeholt</button>` : `<button class="btn btn-ghost btn-sm" data-act="quote-new" data-id="${b.id}">💬 Zitat</button>`}<button class="btn btn-gold btn-sm" data-act="book-finish" data-id="${b.id}">${isWT(b) ? 'Serie fertig 🎉' : 'Fertig 🎉'}</button></div></div>`;
}
function spineHTML(b) {
  if (isWT(b)) return `<div class="bk"><button class="spine wt st-${b.status}" style="--c:${spineColor(b)};width:30px;height:${136 + (strHash(b.id) % 20)}px" data-act="book-open" data-id="${b.id}" title="${esc(b.title)} · Webtoon · Folge ${+b.page || 0}"><span>${esc(b.title)}</span><i class="wt-ico">🌀</i></button></div>`;
  const pg = clamp(+b.pages || 250, 60, 1000), w = Math.round(22 + 24 * (pg - 60) / 940), h = 118 + (strHash(b.id) % 44);
  return `<div class="bk"><button class="spine st-${b.status}" style="--c:${spineColor(b)};width:${w}px;height:${h}px" data-act="book-open" data-id="${b.id}" title="${esc(b.title)}${b.author ? ' – ' + esc(b.author) : ''}${b.rating ? ' · ' + stars(b.rating) : ''}"><span>${esc(b.title)}</span>${b.rating >= 5 ? '<i class="sp-star">★</i>' : ''}</button></div>`;
}
function libShelf() {
  const all = S.books, cnt = k => all.filter(b => k === 'all' || b.status === k || (k === 'webtoon' && isWT(b))).length, q = normTxt(libQ);
  const reading = all.filter(b => b.status === 'reading');
  let list = all.filter(b => (libFilter === 'all' || b.status === libFilter || (libFilter === 'webtoon' && isWT(b))) && (!q || normTxt(b.title + ' ' + (b.author || '') + ' ' + (b.genre || '')).includes(q)));
  const sorters = { recent: (a, b) => (b.u || 0) - (a.u || 0), title: (a, b) => a.title.localeCompare(b.title, 'de'), author: (a, b) => (a.author || '').localeCompare(b.author || '', 'de') || a.title.localeCompare(b.title, 'de'), rating: (a, b) => (b.rating || 0) - (a.rating || 0), color: (a, b) => SPINE_COLORS.indexOf(spineColor(a)) - SPINE_COLORS.indexOf(spineColor(b)) };
  list = list.sort(sorters[libSort] || sorters.recent);
  return `${reading.length ? `<h3 style="font-size:16px">📖 Lese ich gerade</h3><div class="grid g-auto">${reading.map(readingCard).join('')}</div>` : ''}
    <div class="row between wrap" style="gap:8px"><h3 style="font-size:16px">📚 Mein Bücherregal</h3>
      <select data-change="lib-sort" style="width:auto" aria-label="Sortieren">${[['recent', 'Zuletzt geändert'], ['title', 'Titel A–Z'], ['author', 'Autor:in'], ['rating', 'Bewertung'], ['color', 'Nach Farbe 🌈']].map(([k, l]) => `<option value="${k}" ${libSort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="row wrap" style="gap:6px">${[['all', '📚', 'Alle'], ...Object.entries(BOOK_STATUS).map(([k, [i, l]]) => [k, i, l]), ['webtoon', '🌀', 'Webtoons']].filter(([k]) => k !== 'caught' || cnt('caught')).map(([k, i, l]) => `<button class="chip ${libFilter === k ? 'c-jade' : 'c-gray'}" data-act="lib-filter" data-k="${k}">${i} ${l} · ${cnt(k)}</button>`).join('')}</div>
    <input type="search" id="lib-search" placeholder="🔍 Titel, Autor:in oder Genre …" value="${esc(libQ)}" data-input="lib-search" aria-label="Bücher durchsuchen">
    ${list.length ? `<div class="shelf">${list.map(spineHTML).join('')}</div><p class="xs faint">Tippe auf einen Buchrücken für Details. Dicke = Seitenzahl · 🔖 Wunschliste ist blass · Lesezeichen = lese ich gerade.</p>`
      : `<div class="card empty">${all.length ? 'Keine Bücher in dieser Auswahl.' : 'Dein Regal ist noch leer. Füge dein erstes Buch mit „+ Buch“ hinzu – gelesene, aktuelle oder welche von deiner Wunschliste.'}</div>`}`;
}
A['lib-filter'] = d => { libFilter = d.k; render(); };
A['lib-sort'] = (d, el) => { libSort = el.value; render(); };
A['lib-search'] = (d, el) => { libQ = el.value; const pos = el.selectionStart; render(); const n = $('#lib-search'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { } } };

/* ---------- Buch anlegen / bearbeiten ---------- */
A['book-new'] = () => openBookForm(null);
A['book-edit'] = d => openBookForm(d.id);
function openBookForm(id, preset = {}) {
  ensureBooks();
  const b = id ? bookById(id) : { title: '', author: '', status: 'reading', format: 'book', pages: '', page: 0, genre: '', rating: 0, started: today(), finished: '', review: '', color: '', ...preset };
  if (!b) return;
  const genres = [...new Set(S.books.map(x => x.genre).filter(Boolean))];
  openModal({
    wide: true, title: id ? 'Buch bearbeiten' : '📖 Neues Buch', danger: id ? 'Löschen' : null,
    onDanger: () => setTimeout(() => confirmBox(`„${b.title}“ aus der Bibliothek löschen? Auch die Lese-Einträge dazu werden entfernt.`, 'Löschen', () => { S.books = S.books.filter(x => x.id !== id); S.readLog = S.readLog.filter(l => l.bookId !== id); save(); render(); }), 0),
    body: `<div class="form-grid">
      <div class="full"><label class="f">Titel</label><input type="text" name="title" value="${esc(b.title)}" required autofocus maxlength="200"></div>
      <div><label class="f">Autor:in</label><input type="text" name="author" value="${esc(b.author || '')}" maxlength="120"></div>
      <div><label class="f">Genre</label><input type="text" name="genre" value="${esc(b.genre || '')}" list="genre-list" maxlength="60" placeholder="z. B. Fantasy, Sachbuch, Manga"><datalist id="genre-list">${['Roman', 'Fantasy', 'Krimi / Thriller', 'Science-Fiction', 'Sachbuch', 'Biografie', 'Manga / Comic', 'Klassiker', 'Lyrik', 'Ratgeber', 'Romance', 'Action', 'Isekai', 'Slice of Life', 'Horror', ...genres].filter((g, i, a) => a.indexOf(g) === i).map(g => `<option value="${esc(g)}">`).join('')}</datalist></div>
      <div><label class="f">Status</label><select name="status">${Object.entries(BOOK_STATUS).map(([k, [i, l]]) => `<option value="${k}" ${b.status === k ? 'selected' : ''}>${i} ${l}</option>`).join('')}</select></div>
      <div><label class="f">Format</label><select name="format" data-change="book-fmt">${Object.entries(BOOK_FORMAT).map(([k, l]) => `<option value="${k}" ${b.format === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div><label class="f" id="bf-pages">${isWT(b) ? 'Folgen gesamt (leer = laufend)' : 'Seitenzahl (Hörbuch: leer lassen)'}</label><input type="number" name="pages" value="${esc(b.pages || '')}" min="0" max="20000"></div>
      <div><label class="f" id="bf-page">${isWT(b) ? 'Aktuelle Folge' : 'Aktuelle Seite (Hörbuch: %)'}</label><input type="number" name="page" value="${+b.page || 0}" min="0" max="20000"></div>
      <div class="wt-only ${isWT(b) ? '' : 'hidden'}"><label class="f">Neue Folgen am</label><select name="releaseDay"><option value="">– unregelmäßig –</option>${DAYS_LONG.map((d, i) => `<option value="${i}" ${String(b.releaseDay) === String(i) ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
      <div class="wt-only ${isWT(b) ? '' : 'hidden'}"><label class="f">Plattform (optional)</label><input type="text" name="platform" value="${esc(b.platform || '')}" maxlength="40" placeholder="z. B. Webtoon, Tapas, Kakao"></div>
      <div><label class="f">Angefangen</label><input type="date" name="started" value="${esc(b.started || '')}"></div>
      <div><label class="f">Beendet</label><input type="date" name="finished" value="${esc(b.finished || '')}"></div>
      <div><label class="f">Bewertung</label><select name="rating">${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}" ${(+b.rating || 0) === n ? 'selected' : ''}>${n ? stars(n) : '– keine –'}</option>`).join('')}</select></div>
      <div><label class="f">Farbe des Buchrückens</label><div class="row wrap" style="gap:6px">${['', ...SPINE_COLORS].map(c => `<label style="cursor:pointer" title="${c ? '' : 'automatisch'}"><input type="radio" name="color" value="${c}" ${(b.color || '') === c ? 'checked' : ''} style="display:none"><span class="swatch" style="display:block;width:24px;height:24px;border-radius:6px;background:${c || 'linear-gradient(135deg,#8E3B46,#3B7A57,#2E4A7D)'};border:3px solid transparent"></span></label>`).join('')}</div></div>
      <div class="full"><label class="f">Notizen / Fazit</label><textarea name="review" style="min-height:80px" maxlength="5000" placeholder="Was hat dir gefallen? Was nimmst du mit?">${esc(b.review || '')}</textarea></div></div>
      <style>input[name=color]:checked+.swatch{border-color:var(--text)!important}</style>`,
    onOk: f => {
      const title = f.title.value.trim(); if (!title) return false;
      const status = f.status.value, format = f.format.value;
      const vals = { title, author: f.author.value.trim(), genre: f.genre.value.trim(), status, format, pages: format === 'audio' ? '' : (+f.pages.value || ''), releaseDay: format === 'webtoon' && f.releaseDay.value !== '' ? +f.releaseDay.value : '', platform: format === 'webtoon' ? f.platform.value.trim() : '', page: Math.max(0, +f.page.value || 0), started: f.started.value, finished: f.finished.value, rating: clamp(+f.rating.value || 0, 0, 5), review: f.review.value.trim(), color: (f.querySelector('input[name=color]:checked') || {}).value || '', u: Date.now() };
      if (status === 'done' && !vals.finished) vals.finished = today();
      if (status === 'reading' && !vals.started) vals.started = today();
      if (id) Object.assign(b, vals); else { S.books.push({ id: 'b-' + uid(), quotes: [], created: Date.now(), ...vals }); ensureReadHabit(); }
      save(); render(); toast(id ? 'Gespeichert' : `„${title}“ steht jetzt im Regal 📚`);
    }
  });
}

/* ---------- Buch-Details ---------- */
A['book-open'] = d => openBookDetail(d.id);
function openBookDetail(id) {
  const b = bookById(id); if (!b) return;
  const log = S.readLog.filter(l => l.bookId === id).sort((x, y) => y.date.localeCompare(x.date) || (y.u || 0) - (x.u || 0));
  const pagesRead = log.reduce((a, l) => a + (+l.pages || 0), 0), days = new Set(log.map(l => l.date)).size;
  const st = BOOK_STATUS[b.status] || BOOK_STATUS.want;
  openModal({
    wide: true, noFoot: true, title: '📖 Buch',
    body: `<div class="row" style="gap:16px;align-items:flex-start">
        <div class="big-cover" style="background:${spineColor(b)}"><span>${esc(b.title)}</span><small>${esc(b.author || '')}</small></div>
        <div class="grow" style="min-width:0"><h3>${esc(b.title)}</h3><div class="sm muted">${esc(b.author || 'Autor:in unbekannt')}</div>
          <div class="row wrap" style="gap:4px;margin-top:8px"><span class="chip c-jade">${st[0]} ${st[1]}</span>${b.format ? `<span class="chip c-gray">${BOOK_FORMAT[b.format] || ''}</span>` : ''}${b.genre ? `<span class="chip c-gray">${esc(b.genre)}</span>` : ''}${b.rating ? `<span class="chip c-gold">${stars(b.rating)}</span>` : ''}</div>
          ${b.status !== 'want' ? `<div class="row between xs" style="margin:10px 0 3px"><span>${totalOf(b) ? `${b.status === 'done' ? totalOf(b) : (+b.page || 0)} / ${totalOf(b)} ${unitOf(b)}` : ''}</span><b>${bookPct(b)} %</b></div>${bar(bookPct(b))}` : ''}
          <div class="xs muted" style="margin-top:6px">${b.started ? `Angefangen ${fmtDate(b.started)}` : ''}${b.finished ? ` · Beendet ${fmtDate(b.finished)}` : ''}${(b.history || []).length ? ` · schon ${b.history.length}× gelesen` : ''}${b.started && b.finished ? ` · ${Math.max(1, diffDays(b.started, b.finished) + 1)} Tage` : ''}${days ? ` · an ${days} Tag${days === 1 ? '' : 'en'} gelesen (${pagesRead} ${unitOf(b)})` : ''}</div></div></div>
      ${b.review ? `<div class="card flat mt" style="padding:12px"><div class="xs muted b">Notizen / Fazit</div><div class="sm">${multi(b.review)}</div></div>` : ''}
      <div class="row wrap mt2" style="gap:6px">
        ${b.status === 'want' ? `<button type="button" class="btn btn-jade" data-act="book-start" data-id="${b.id}">📖 Jetzt lesen</button>` : ''}
        ${b.status === 'reading' ? `<button type="button" class="btn btn-jade" data-act="read-log" data-id="${b.id}">${posLabel(b)} eintragen</button>${isWT(b) && !totalOf(b) ? `<button type="button" class="btn btn-ghost" data-act="wt-caught" data-id="${b.id}">⏳ Aufgeholt</button>` : ''}<button type="button" class="btn btn-gold" data-act="book-finish" data-id="${b.id}">Fertig 🎉</button>` : ''}
        ${b.status === 'dnf' || b.status === 'done' || b.status === 'caught' ? `<button type="button" class="btn btn-ghost" data-act="book-start" data-id="${b.id}">↻ ${b.status === 'done' ? 'Nochmal lesen' : 'Weiterlesen'}</button>` : ''}${b.status === 'caught' ? `<button type="button" class="btn btn-jade" data-act="read-quick" data-id="${b.id}" data-n="1">+1 Folge</button>` : ''}
        <button type="button" class="btn btn-ghost" data-act="quote-new" data-id="${b.id}">💬 Zitat</button>
        <button type="button" class="btn btn-ghost" data-act="book-edit" data-id="${b.id}">✎ Bearbeiten</button>
        ${b.status === 'reading' ? `<button type="button" class="btn btn-danger btn-sm" data-act="book-dnf" data-id="${b.id}">Abbrechen</button>` : ''}</div>
      ${(b.quotes || []).length ? `<h4 class="mt2">💬 Zitate (${b.quotes.length})</h4><div class="stack mt">${b.quotes.map(q => `<div class="quote"><div>„${multi(q.text)}“</div><div class="row between xs muted"><span>${q.page ? 'S. ' + esc(q.page) : ''}</span><button type="button" class="link" data-act="quote-del" data-id="${b.id}" data-q="${q.id}">entfernen</button></div></div>`).join('')}</div>` : ''}
      ${log.length ? `<h4 class="mt2">📅 Lese-Tagebuch</h4><div class="stack mt" style="max-height:200px;overflow:auto">${log.slice(0, 30).map(l => `<div class="item"><span class="timeline-time">${fmtShort(l.date)}</span><span class="t">+${+l.pages || 0} ${unitOf(b)}${l.min ? ` · ${+l.min} Min` : ''}</span><button type="button" class="btn btn-danger btn-sm" data-act="readlog-del" data-id="${l.id}" aria-label="Eintrag löschen">✕</button></div>`).join('')}</div>` : ''}
      <div class="row mt2" style="justify-content:flex-end"><button type="button" class="btn btn-ghost" data-act="modal-close">Schließen</button></div>`
  });
}
A['book-start'] = d => { const b = bookById(d.id); if (!b) return; const again = b.status === 'done'; if (again) { b.page = 0; if (b.finished) b.history = [...(Array.isArray(b.history) ? b.history : []), b.finished]; } b.status = 'reading'; b.started = again || !b.started ? today() : b.started; b.finished = ''; b.u = Date.now(); ensureReadHabit(); save(); closeModal(); render(); toast(`Viel Spaß mit „${b.title}“ 📖`); };
A['book-dnf'] = d => { const b = bookById(d.id); if (!b) return; closeModal(); confirmBox(`„${b.title}“ abbrechen? Du kannst es später jederzeit weiterlesen.`, 'Abbrechen', () => { b.status = 'dnf'; b.u = Date.now(); save(); render(); }); };
A['readlog-del'] = d => { const l = S.readLog.find(x => x.id === d.id); if (!l) return; const b = bookById(l.bookId); S.readLog = S.readLog.filter(x => x.id !== d.id); if (b && b.status === 'reading') { b.page = Math.max(0, (+b.page || 0) - (+l.pages || 0)); b.u = Date.now(); } save(); closeModal(); render(); if (b) openBookDetail(b.id); };

/* ---------- Lesen eintragen ---------- */
function logRead(b, delta, min = 0, date = today()) {
  delta = Math.round(+delta || 0); if (!b || (delta <= 0 && !min)) return;
  const t = totalOf(b); b.page = t ? Math.min(t, (+b.page || 0) + delta) : (+b.page || 0) + delta; b.u = Date.now();
  S.readLog.push({ id: 'r-' + uid(), bookId: b.id, date, pages: Math.max(0, delta), min: Math.max(0, Math.round(+min || 0)), u: Date.now() });
  ensureReadHabit(); save();
  if (t && b.page >= t && (b.status === 'reading' || b.status === 'caught')) setTimeout(() => openFinish(b.id), 120);
}
A['read-quick'] = (d, el) => { const b = bookById(d.id); if (!b) return; logRead(b, +d.n); render(); floatEmoji(el, '📖', 3); toast(isWT(b) ? `+${d.n} Folge${+d.n === 1 ? '' : 'n'} · heute ${readEpsOn(today())} Folgen 🌀` : `+${d.n} ${unitOf(b)} · heute ${readPagesOn(today())} Seiten`); };
A['read-log'] = d => {
  ensureBooks(); const reading = S.books.filter(b => b.status === 'reading' || b.status === 'caught');
  if (!reading.length) { toast('Du liest gerade kein Buch – lege eins an oder starte eins aus der Wunschliste.'); openBookForm(null); return; }
  const sel = (d && d.id && bookById(d.id)) || reading[0];
  openModal({
    title: '📖 Lesen eintragen', okText: 'Eintragen',
    body: `<div class="form-grid">
      <div class="full"><label class="f">Buch</label><select name="book" data-change="readlog-book">${reading.map(b => `<option value="${b.id}" ${b.id === sel.id ? 'selected' : ''}>${esc(b.title)} (${+b.page || 0}${totalOf(b) ? '/' + totalOf(b) : ''} ${unitOf(b)})</option>`).join('')}</select></div>
      <div><label class="f" id="rl-lbl">Ich bin jetzt bei ${posLabel(sel)}</label><input type="number" name="to" min="0" max="20000" placeholder="${(+sel.page || 0) + (sel.format === 'audio' ? 10 : 20)}" autofocus></div>
      <div><label class="f">… oder so viele gelesen</label><input type="number" name="n" min="0" max="5000" placeholder="z. B. 30"></div>
      <div><label class="f">Minuten (optional)</label><input type="number" name="min" min="0" max="1440"></div>
      <div><label class="f">Datum</label><input type="date" name="date" value="${today()}" max="${today()}"></div></div>`,
    onOk: f => {
      const b = bookById(f.book.value); if (!b) return false;
      const to = f.to.value === '' ? null : +f.to.value, n = +f.n.value || 0, delta = to !== null ? to - (+b.page || 0) : n;
      if (to !== null && delta < 0) { b.page = Math.max(0, to); b.u = Date.now(); save(); render(); toast('Seite korrigiert'); return; }
      if (delta <= 0 && !(+f.min.value)) { toast('Bitte Seite oder Anzahl eintragen.'); return false; }
      logRead(b, delta, +f.min.value || 0, f.date.value && f.date.value <= today() ? f.date.value : today()); render();
      toast(`+${delta} ${unitOf(b)} 📖 ${readStreak() > 1 ? `· ${readStreak()} Tage Lese-Serie 🔥` : ''}`);
    }
  });
};
A['readlog-book'] = (d, el) => { const b = bookById(el.value), l = $('#rl-lbl'); if (b && l) l.textContent = `Ich bin jetzt bei ${posLabel(b)}`; };

/* ---------- Buch beenden ---------- */
A['book-finish'] = d => { closeModal(); openFinish(d.id); };
function openFinish(id) {
  const b = bookById(id); if (!b) return;
  openModal({
    title: `🎉 „${esc(b.title)}“ ausgelesen!`, okText: 'Ins Regal stellen',
    body: `<p class="sm muted">Wie fandest du es?</p>
      <div class="rate-row">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="rating" value="${n}" ${(+b.rating || 0) === n ? 'checked' : ''}><span>★</span></label>`).join('')}</div>
      <label class="f mt">Kurzes Fazit (optional)</label><textarea name="review" style="min-height:70px" maxlength="5000">${esc(b.review || '')}</textarea>
      <label class="f mt">Beendet am</label><input type="date" name="finished" value="${today()}" max="${today()}">`,
    onOk: f => {
      const r = f.querySelector('input[name=rating]:checked');
      Object.assign(b, { status: 'done', page: totalOf(b) || b.page, rating: r ? +r.value : (b.rating || 0), review: f.review.value.trim(), finished: f.finished.value || today(), u: Date.now() });
      save(); render(); petals(innerWidth / 2, innerHeight / 3, 36);
      const n = doneIn(yearNow()).length, g = S.settings.readGoal || 12;
      toast(n === g ? `🏆 Lese-Challenge geschafft: ${n} Bücher in ${yearNow()}!` : `📚 Buch Nr. ${n} in ${yearNow()} – noch ${Math.max(0, g - n)} bis zu deinem Ziel`, 5000);
    }
  });
}

/* ---------- Zitate ---------- */
A['quote-new'] = d => {
  const b = bookById(d.id); if (!b) return;
  openModal({
    title: `💬 Zitat aus „${esc(b.title)}“`,
    body: `<label class="f">Zitat</label><textarea name="text" style="min-height:100px" autofocus maxlength="3000"></textarea><label class="f mt">Seite (optional)</label><input type="number" name="page" min="0" max="20000" value="${+b.page || ''}">`,
    onOk: f => { const text = f.text.value.trim(); if (!text) return false; b.quotes = b.quotes || []; b.quotes.push({ id: 'q-' + uid(), text, page: +f.page.value || '', date: today() }); b.u = Date.now(); save(); render(); toast('Zitat gespeichert 💬'); }
  });
};
A['quote-del'] = d => { const b = bookById(d.id); if (!b) return; b.quotes = (b.quotes || []).filter(q => q.id !== d.q); b.u = Date.now(); save(); closeModal(); render(); openBookDetail(b.id); };
function allQuotes() { return S.books.flatMap(b => (b.quotes || []).map(q => ({ ...q, b }))); }
let quoteQ = '';
function libQuotes() {
  const all = allQuotes(), qn = normTxt(quoteQ);
  if (!all.length) return '<div class="card empty">Noch keine Zitate. Beim Lesen auf „💬 Zitat“ tippen und schöne Stellen sammeln.</div>';
  const day = all[strHash(today()) % all.length], list = all.filter(x => !qn || normTxt(x.text + ' ' + x.b.title + ' ' + (x.b.author || '')).includes(qn));
  return `<div class="card hero quote-day"><div class="xs gold-t b cn">今日名言 Zitat des Tages</div><div class="quote-big">„${multi(day.text)}“</div><div class="sm muted">— ${esc(day.b.author || '')}${day.b.author ? ', ' : ''}<i>${esc(day.b.title)}</i>${day.page ? ', S. ' + esc(day.page) : ''}</div></div>
    <input type="search" id="quote-search" placeholder="🔍 Zitate durchsuchen …" value="${esc(quoteQ)}" data-input="quote-search" aria-label="Zitate durchsuchen">
    <div class="stack">${list.map(x => `<div class="quote" style="border-left-color:${spineColor(x.b)}"><div>„${multi(x.text)}“</div><div class="xs muted" style="margin-top:4px"><button class="link" data-act="book-open" data-id="${x.b.id}">${esc(x.b.title)}</button>${x.page ? ' · S. ' + esc(x.page) : ''}</div></div>`).join('') || '<div class="empty">Keine Treffer.</div>'}</div>`;
}
A['quote-search'] = (d, el) => { quoteQ = el.value; const pos = el.selectionStart; render(); const n = $('#quote-search'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (_) { } } };

/* ---------- Statistik ---------- */
function libStats() {
  const y = yearNow(), done = doneIn(y), all = S.books.filter(b => b.status === 'done'), rated = all.filter(b => b.rating);
  const avg = rated.length ? (rated.reduce((a, b) => a + b.rating, 0) / rated.length) : 0;
  const d14 = Array.from({ length: 14 }, (_, i) => addKey(today(), i - 13));
  const months = Array.from({ length: 12 }, (_, i) => done.filter(b => +b.finished.slice(5, 7) === i + 1).length);
  const count = (arr, f) => { const m = {}; arr.forEach(b => { const k = f(b); if (k) m[k] = (m[k] || 0) + 1; }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const genres = count(all.concat(S.books.filter(b => b.status === 'reading')), b => b.genre).slice(0, 6), authors = count(all, b => b.author).slice(0, 3);
  const maxG = Math.max(1, ...genres.map(g => g[1]));
  const durs = all.filter(b => b.started && b.finished).map(b => diffDays(b.started, b.finished) + 1).filter(n => n > 0);
  const fav = rated.slice().sort((a, b) => b.rating - a.rating || (b.u || 0) - (a.u || 0))[0];
  return `<div class="grid g4">${[['Bücher ' + y, done.length, 'gold'], ['Seiten ' + y, pagesIn(y).toLocaleString('de-DE'), 'jade'], ['Ø Bewertung', avg ? fmtNum(avg) + ' ★' : '–', 'pink'], ['Längste Lese-Serie', bestReadStreak() + ' Tage', 'jade']].map(([l, v, c]) => `<div class="card center"><div class="xs muted">${l}</div><div class="${c}-t b" style="font-size:22px">${v}</div></div>`).join('')}</div>
    <div class="grid g2">
      <div class="card"><h3>Seiten – letzte 14 Tage</h3><div class="mt">${barChart(d14.map(readPagesOn), d14.map(k => parseD(k).getDate()), false, '')}</div></div>
      <div class="card"><h3>Ausgelesen pro Monat ${y}</h3><div class="mt">${barChart(months, MONTHS.map(m => m.slice(0, 3)), true, '')}</div></div></div>
    <div class="grid g2">
      <div class="card"><h3>Lieblingsgenres</h3><div class="stack mt">${genres.length ? genres.map(([g, n]) => `<div class="hbar"><span style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(g)}</span><div class="bar"><i style="width:${100 * n / maxG}%"></i></div><b>${n}</b></div>`).join('') : '<div class="empty">Trage bei deinen Büchern ein Genre ein.</div>'}</div></div>
      <div class="card"><h3>Highlights</h3><div class="stack mt sm">
        ${fav ? `<div>⭐ Lieblingsbuch: <button class="link" data-act="book-open" data-id="${fav.id}">${esc(fav.title)}</button> ${stars(fav.rating)}</div>` : ''}
        ${authors.length ? `<div>✍️ Meistgelesen: ${authors.map(([a, n]) => `<b>${esc(a)}</b> (${n})`).join(', ')}</div>` : ''}
        ${durs.length ? `<div>⏱️ Ø ${Math.round(durs.reduce((a, n) => a + n, 0) / durs.length)} Tage pro Buch</div>` : ''}
        <div>📚 Insgesamt gelesen: <b>${all.length}</b> Bücher · 🔖 Wunschliste: <b>${S.books.filter(b => b.status === 'want').length}</b></div>
        <div>💬 Gesammelte Zitate: <b>${allQuotes().length}</b></div>
        ${S.books.some(isWT) ? `<div>🌀 Webtoons: <b>${S.books.filter(b => isWT(b) && ['reading', 'caught'].includes(b.status)).length}</b> laufend · <b>${epsIn(today().slice(0, 7))}</b> Folgen diesen Monat · <b>${epsIn(yearNow())}</b> dieses Jahr</div>` : ''}</div></div></div>`;
}

/* ---------- Leseziele ---------- */
A['lib-settings'] = () => {
  const s = S.settings, hab = S.habits.some(h => h.auto === 'read');
  openModal({
    title: '⚙️ Leseziele',
    body: `<div class="form-grid"><div><label class="f">Bücher pro Jahr (Lese-Challenge)</label><input type="number" name="goal" min="1" max="500" value="${s.readGoal || 12}"></div>
      <div><label class="f">Tagesziel Seiten</label><input type="number" name="daily" min="1" max="1000" value="${s.readDailyPages || 10}"></div>
      <label class="full row" style="cursor:pointer"><input type="checkbox" name="habit" ${hab ? 'checked' : ''}> <span class="sm">„📖 Lesen“ als Gewohnheit im Habit-Grid zählen (automatisch erledigt, wenn das Tagesziel erreicht ist)</span></label></div>`,
    onOk: f => {
      s.readGoal = clamp(+f.goal.value || 12, 1, 500); s.readDailyPages = clamp(+f.daily.value || 10, 1, 1000);
      if (f.habit.checked) ensureReadHabit(); else S.habits = S.habits.filter(h => h.auto !== 'read');
      save(); render();
    }
  });
};

/* ---------- Startseite ---------- */
function booksDash() {
  ensureBooks(); if (!S.books.length) return '';
  const b = S.books.filter(x => x.status === 'reading').sort((a, c) => (c.u || 0) - (a.u || 0))[0], y = yearNow(), goal = S.settings.readGoal || 12, n = doneIn(y).length;
  return `<div class="card accent-gold"><div class="row between wrap"><h3>📖 ${b ? 'Lese ich gerade' : 'Bibliothek'}</h3><span class="chip c-gold">${n}/${goal} Bücher ${y} · 🔥 ${readStreak()}</span></div>
    ${b ? `<div class="row" style="gap:12px;margin-top:10px"><span class="mini-cover" style="background:${spineColor(b)}">${esc(b.title.slice(0, 1))}</span><div class="grow" style="min-width:0"><b class="book-t" data-act="book-open" data-id="${b.id}">${esc(b.title)}</b><div class="xs muted">${esc(b.author || '')} · ${+b.page || 0}${totalOf(b) ? '/' + totalOf(b) : ''} ${unitOf(b)}</div><div style="margin-top:6px">${bar(bookPct(b))}</div></div></div>
      <div class="row wrap mt" style="gap:6px"><button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="${b.format === 'audio' ? 5 : 10}">+${b.format === 'audio' ? '5 %' : '10 S.'}</button><button class="btn btn-jade btn-sm" data-act="read-log" data-id="${b.id}">Seite eintragen</button><button class="link" data-act="go" data-view="books">Bibliothek →</button></div>`
      : `<p class="xs muted" style="margin:6px 0">Gerade kein Buch in Arbeit. <button class="link" data-act="go" data-view="books">Aus dem Regal wählen →</button></p>`}</div>`;
}

/* ---------- Siegel ---------- */
ACH.push(
  { id: 'bk1', cn: '读书', tier: 'jade', name: 'Erstes Buch', desc: 'Ein Buch ausgelesen', msg: 'Das erste Buch im Regal – auf viele weitere!', val: () => (S.books || []).filter(b => !isWT(b)).reduce((a, b) => a + finishes(b).length, 0), goal: 1 },
  { id: 'bk10', cn: '书虫', tier: 'gold', name: 'Bücherwurm', desc: '10 Bücher ausgelesen', msg: 'Zehn Welten bereist. 书虫!', val: () => (S.books || []).filter(b => !isWT(b)).reduce((a, b) => a + finishes(b).length, 0), goal: 10 },
  { id: 'bkp', cn: '万页', tier: 'red', name: '10.000 Seiten', desc: '10.000 Seiten gelesen (Lese-Tagebuch)', msg: 'Zehntausend Seiten – beeindruckend!', val: () => (S.readLog || []).filter(l => !logWT(l)).reduce((a, l) => a + (+l.pages || 0), 0), goal: 10000 },
  { id: 'bkst', cn: '恒读', tier: 'pink', name: '30 Tage Lese-Serie', desc: '30 Tage am Stück gelesen', msg: 'Lesen ist jetzt eine echte Gewohnheit.', val: () => bestReadStreak(), goal: 30 },
  { id: 'bkgoal', cn: '达标', tier: 'gold', name: 'Lese-Challenge geschafft', desc: 'Jahresziel an Büchern erreicht', msg: 'Ziel erreicht – und das Jahr ist noch nicht vorbei?', val: () => doneIn(yearNow()).length >= (S.settings.readGoal || 12) ? 1 : 0, goal: 1 }
);

/* =====================  LESE-TIMER (Fokus-Timer im Modus „Lesen“)  ===================== */
// Lesezeit zählt nicht als Lernzeit: Sie landet im Lese-Tagebuch, nicht bei den Lern-Sessions.
function bookTimerOptions() {
  const rd = (S.books || []).filter(b => b.status === 'reading' || b.status === 'caught'); if (!rd.length) return '';
  return `<optgroup label="📖 Lesen">${rd.map(b => `<option value="book:${b.id}" ${S.timer.bookId === b.id ? 'selected' : ''}>📖 ${esc(b.title.length > 28 ? b.title.slice(0, 28) + '…' : b.title)}</option>`).join('')}</optgroup>`;
}
A['t-module'] = (d, el) => {
  const v = el.value || '';
  if (v.startsWith('book:')) { S.timer.bookId = v.slice(5); S.timer.moduleId = null; } else { S.timer.bookId = null; S.timer.moduleId = v || null; }
  save(); render();
};
{
  const ls0 = logSession;
  logSession = (sec, pomo) => {
    const b = S.timer.bookId && bookById(S.timer.bookId);
    if (!b || !['reading', 'caught'].includes(b.status)) { if (S.timer.bookId) S.timer.bookId = null; return ls0(sec, pomo); }
    if (sec < 30) return null; ensureBooks();
    const min = Math.max(1, Math.round(sec / 60)), e = { id: 'r-' + uid(), bookId: b.id, date: today(), pages: 0, min, pomo: !!pomo, u: Date.now() };
    S.readLog.push(e); ensureReadHabit(); save();
    setTimeout(() => askPages(b.id, e.id), 250);
    return { sec: Math.round(sec), reading: true };
  };
}
function askPages(bookId, entryId) {
  const b = bookById(bookId), e = S.readLog.find(x => x.id === entryId); if (!b || !e) return;
  openModal({
    title: `📖 ${e.min} Min gelesen`, okText: 'Eintragen',
    body: `<p class="sm muted">„${esc(b.title)}“ – bis wohin bist du gekommen?</p>
      <div class="form-grid"><div><label class="f">Jetzt bei ${posLabel(b)}</label><input type="number" name="to" min="0" max="20000" placeholder="${(+b.page || 0) + (b.format === 'audio' ? 5 : 15)}" autofocus></div>
      <div><label class="f">… oder gelesen</label><input type="number" name="n" min="0" max="5000"></div></div>
      <p class="xs faint mt">Ohne Angabe werden nur die Minuten gespeichert.</p>`,
    onOk: f => {
      const to = f.to.value === '' ? null : +f.to.value, delta = to !== null ? to - (+b.page || 0) : (+f.n.value || 0);
      if (delta > 0) { const t = totalOf(b); b.page = t ? Math.min(t, (+b.page || 0) + delta) : (+b.page || 0) + delta; e.pages = delta; b.u = e.u = Date.now(); save(); render(); toast(`+${delta} ${unitOf(b)} in ${e.min} Min 📖`); if (t && b.page >= t) setTimeout(() => openFinish(b.id), 150); }
    }
  });
}

/* =====================  BÜCHER IM GARTEN  ===================== */
// Jedes ausgelesene Buch schaltet eine Lese-Deko frei (der Reihe nach).
const BOOK_DECO = ['bk_stack', 'bk_owl', 'bk_scroll', 'bk_lamp', 'bk_quill', 'bk_bench'];
function bookDecoUnlocked() { const n = (S.books || []).reduce((a, b) => a + finishes(b).length, 0), c = {}; for (let i = 0; i < n; i++) { const k = BOOK_DECO[i % BOOK_DECO.length]; c[k] = (c[k] || 0) + 1; } return c; }
const bookDecoFree = k => (bookDecoUnlocked()[k] || 0) - ((S.garden && S.garden.bookUsed && S.garden.bookUsed[k]) || 0);
Object.assign(SHOP, {
  bk_stack: { e: '📚', n: 'Bücherturm', p: 0, cat: 'bookdeco', token: bookDecoFree, d: 'Für dein 1. (7., 13. …) ausgelesenes Buch.' },
  bk_owl: { e: '🦉', n: 'Weise Eule', p: 0, cat: 'bookdeco', token: bookDecoFree, d: 'Für dein 2. (8., 14. …) ausgelesenes Buch.' },
  bk_scroll: { e: '📜', n: 'Schriftrolle', p: 0, cat: 'bookdeco', token: bookDecoFree, d: 'Für dein 3. (9., 15. …) ausgelesenes Buch.' },
  bk_lamp: { e: '🕯️', n: 'Leselicht', p: 0, cat: 'bookdeco', token: bookDecoFree, d: 'Für dein 4. (10., 16. …) ausgelesenes Buch.' },
  bk_quill: { e: '🖋️', n: 'Tuschefeder', p: 0, cat: 'bookdeco', token: bookDecoFree, d: 'Für dein 5. (11., 17. …) ausgelesenes Buch.' },
  bk_bench: { e: '🪑', n: 'Lesebank', p: 0, cat: 'bookdeco', token: bookDecoFree, d: 'Für dein 6. (12., 18. …) ausgelesenes Buch.' }
});
{ // nach dem Beenden: Hinweis auf die neue Garten-Belohnung
  const fin0 = openFinish;
  openFinish = id => {
    fin0(id); const cfg = modalCfg; if (!cfg || !cfg.onOk) return; const ok0 = cfg.onOk;
    cfg.onOk = f => { const r = ok0(f); const n = (S.books || []).reduce((a, b) => a + finishes(b).length, 0), it = SHOP[BOOK_DECO[(n - 1) % BOOK_DECO.length]]; if (n > 0 && it) setTimeout(() => toast(`🎁 Neu im Lerngarten: ${it.e} ${it.n} – im Shop unter „📚 Lese-Belohnungen“`, 5000), 600); return r; };
  };
}

/* =====================  RÜCKBLICKE  ===================== */
function readYear(y) {
  const d = doneIn(String(y)), rated = d.filter(b => b.rating), top = rated.slice().sort((a, b) => b.rating - a.rating)[0];
  const g = {}; d.forEach(b => { if (b.genre) g[b.genre] = (g[b.genre] || 0) + 1; }); const topG = Object.entries(g).sort((a, b) => b[1] - a[1])[0];
  const ms = Object.entries(S.moods || {}).filter(([k, v]) => k.startsWith(String(y)) && v && v.m).map(([, v]) => +v.m);
  return { books: d.length, readPages: pagesIn(String(y)), readEps: epsIn(String(y)), topBook: top ? top.title : '', topGenre: topG ? topG[0] : '', moodAvg: ms.length ? ms.reduce((a, n) => a + n, 0) / ms.length : 0, moodDays: ms.length };
}
{
  const yr0 = VIEWS.year.render;
  VIEWS.year.render = function () {
    const s = readYear(yearSel); if (!s.books && !s.readPages && !s.readEps && !s.moodDays) return yr0.call(this);
    return yr0.call(this) + `<div class="grid g2" style="margin-top:16px">
      ${s.books || s.readPages || s.readEps ? `<div class="card"><h3>📖 Lesejahr</h3><ul class="sm" style="margin:10px 0 0 18px;line-height:1.8"><li><b>${s.books}</b> Bücher ausgelesen · <b>${s.readPages.toLocaleString('de-DE')}</b> Seiten</li>${s.readEps ? `<li><b>${s.readEps}</b> Webtoon-Folgen</li>` : ''}${s.topBook ? `<li>Lieblingsbuch: <b>${esc(s.topBook)}</b></li>` : ''}${s.topGenre ? `<li>Lieblingsgenre: <b>${esc(s.topGenre)}</b></li>` : ''}</ul></div>` : ''}
      ${s.moodDays ? `<div class="card"><h3>${MOODS[Math.round(s.moodAvg) - 1][0]} Stimmung</h3><p class="sm mt">Ø <b>${fmtNum(s.moodAvg)}</b> von 5 an ${s.moodDays} Tagen</p></div>` : ''}</div>`;
  };
}
function weekExtraHi(st) {
  const out = [], days = st.days, pages = (S.readLog || []).filter(l => days.includes(l.date) && !logWT(l)).reduce((a, l) => a + (+l.pages || 0), 0), eps = (S.readLog || []).filter(l => days.includes(l.date) && logWT(l)).reduce((a, l) => a + (+l.pages || 0), 0);
  const fin = (S.books || []).flatMap(b => finishes(b).filter(d => days.includes(d)).map(() => b.title));
  if (pages) out.push(`📖 ${pages} Seiten gelesen${fin.length ? ` · ausgelesen: ${fin.map(t => `<b>${esc(t)}</b>`).join(', ')}` : ''}`);
  const ms = days.map(d => (S.moods || {})[d]).filter(m => m && m.m);
  if (ms.length) { const best = days.filter(d => (S.moods || {})[d] && S.moods[d].m).sort((a, b) => S.moods[b].m - S.moods[a].m)[0]; out.push(`${MOODS[Math.round(ms.reduce((a, m) => a + m.m, 0) / ms.length) - 1][0]} Ø Stimmung ${fmtNum(ms.reduce((a, m) => a + m.m, 0) / ms.length)}/5 · bester Tag: ${DAYS_LONG[days.indexOf(best)]}${S.moods[best].t ? ` („${esc(S.moods[best].t)}“)` : ''}`); }
  if (eps) out.push(`🌀 ${eps} Webtoon-Folge${eps === 1 ? '' : 'n'} gelesen`);
  return out;
}

/* =====================  STIMMUNGS-TAGEBUCH (minimalistisch)  ===================== */
const MOODS = [['😣', 'mies', '#B85C6E'], ['😕', 'naja', '#D9977A'], ['😐', 'okay', '#CDB76A'], ['🙂', 'gut', '#7FB58E'], ['😄', 'super', '#3B7A57']];
DASH_WIDGETS.push(['mood', '🙂 Stimmungs-Tagebuch']);
function moodInsight() {
  const ent = Object.entries(S.moods || {}).filter(([k, v]) => v && v.m && k >= addKey(today(), -59) && k <= today());
  const cands = [['Lernziel erreicht', d => { const h = S.habits.find(x => x.id === 'h-study'); return h && habitDone(d, h); }], ['trainiert', d => { const h = S.habits.find(x => x.id === 'h-train'); return h && habitDone(d, h); }], ['gelesen', d => readAmountOn(d) > 0]];
  let best = null;
  cands.forEach(([lbl, f]) => { const a = ent.filter(([d]) => f(d)).map(([, v]) => v.m), b = ent.filter(([d]) => !f(d)).map(([, v]) => v.m); if (a.length < 3 || b.length < 3) return; const av = a.reduce((x, y) => x + y, 0) / a.length, bv = b.reduce((x, y) => x + y, 0) / b.length; if (!best || Math.abs(av - bv) > Math.abs(best.d)) best = { lbl, av, bv, d: av - bv }; });
  return best && Math.abs(best.d) >= .3 ? `An Tagen, an denen du ${best.lbl} hast: Ø ${fmtNum(best.av)} · sonst Ø ${fmtNum(best.bv)}` : '';
}
function moodDash() {
  const t = today(), cur = (S.moods || {})[t] || {}, days = Array.from({ length: 14 }, (_, i) => addKey(t, i - 13)), ins = moodInsight();
  return `<div class="card mood-card"><div class="row between wrap"><h3>Wie war dein Tag?</h3><div class="mood-dots" aria-label="Stimmung der letzten 14 Tage">${days.map(d => { const m = (S.moods || {})[d]; return `<i title="${fmtShort(d)}${m && m.m ? ' · ' + MOODS[m.m - 1][1] : ''}" style="${m && m.m ? `background:${MOODS[m.m - 1][2]}` : ''}"></i>`; }).join('')}</div></div>
    <div class="mood-pick">${MOODS.map(([e, l], i) => `<button class="${cur.m === i + 1 ? 'on' : ''}" data-act="mood-set" data-v="${i + 1}" title="${l}" aria-label="${l}">${e}</button>`).join('')}</div>
    ${cur.m ? `<input type="text" class="mood-txt" maxlength="140" placeholder="Ein Satz zum Tag (optional)" value="${esc(cur.t || '')}" data-change="mood-text" aria-label="Ein Satz zum Tag">` : ''}
    ${ins ? `<p class="xs muted" style="margin-top:8px">💡 ${ins}</p>` : ''}</div>`;
}
A['mood-set'] = d => { S.moods = S.moods || {}; const t = today(), v = +d.v, cur = S.moods[t] || {}; if (cur.m === v) delete S.moods[t]; else S.moods[t] = { ...cur, m: v }; save(); render(); };
A['mood-text'] = (d, el) => { const t = today(); if (!S.moods || !S.moods[t]) return; S.moods[t].t = el.value.trim().slice(0, 140); save(); };

/* =====================  WEBTOONS  ===================== */
const epsIn = prefix => (S.readLog || []).filter(l => l.date.startsWith(prefix) && logWT(l)).reduce((a, l) => a + (+l.pages || 0), 0);
A['book-fmt'] = (d, el) => {
  const wt = el.value === 'webtoon'; $$('#mf .wt-only').forEach(n => n.classList.toggle('hidden', !wt));
  const p1 = $('#bf-pages'), p2 = $('#bf-page'); if (p1) p1.textContent = wt ? 'Folgen gesamt (leer = laufend)' : 'Seitenzahl (Hörbuch: leer lassen)'; if (p2) p2.textContent = wt ? 'Aktuelle Folge' : 'Aktuelle Seite (Hörbuch: %)';
};
A['wt-caught'] = d => { const b = bookById(d.id); if (!b) return; b.status = 'caught'; b.u = Date.now(); save(); closeModal(); render(); toast(`⏳ „${b.title}“ aufgeholt – wartet auf neue Folgen`); };
const wtNewToday = () => (S.books || []).filter(b => isWT(b) && ['reading', 'caught'].includes(b.status) && b.releaseDay !== '' && b.releaseDay != null && +b.releaseDay === dow(new Date()));
function caughtStrip() {
  const c = S.books.filter(b => b.status === 'caught'); if (!c.length) return '';
  return `<h3 style="font-size:16px">⏳ Wartet auf neue Folgen</h3><div class="stack">${c.map(b => `<div class="item"><span class="mini-cover" style="background:${spineColor(b)};width:30px;height:42px;font-size:14px">${esc(b.title.slice(0, 1))}</span><span class="t"><b class="book-t" data-act="book-open" data-id="${b.id}">${esc(b.title)}</b><span class="xs muted">Folge ${+b.page || 0}${b.releaseDay !== '' && b.releaseDay != null ? ' · neu: ' + DAYS_LONG[+b.releaseDay] : ''}${b.platform ? ' · ' + esc(b.platform) : ''}</span></span>${wtNewToday().includes(b) ? '<span class="chip c-pink">🆕 heute</span>' : ''}<button class="btn btn-ghost btn-sm" data-act="read-quick" data-id="${b.id}" data-n="1">+1 Folge</button></div>`).join('')}</div>`;
}
{ // „Aufgeholt“-Leiste unter „Lese ich gerade“ und Hinweis auf neue Folgen auf der Startseite
  const sh0 = libShelf; libShelf = () => { const h = sh0(), i = h.indexOf('<div class="row between wrap" style="gap:8px"><h3 style="font-size:16px">📚 Mein Bücherregal'); return i < 0 ? h : h.slice(0, i) + caughtStrip() + h.slice(i); };
  const bd0 = booksDash; booksDash = () => { const n = wtNewToday(); const h = bd0(); if (!n.length) return h; const line = `<div class="note-box mt">🆕 Heute neue Folge${n.length > 1 ? 'n' : ''}: ${n.map(b => `<button class="link" data-act="book-open" data-id="${b.id}">${esc(b.title)}</button>`).join(', ')}</div>`; return h ? h.replace(/<\/div>$/, line + '</div>') : `<div class="card accent-gold"><h3>🌀 Webtoons</h3>${line}</div>`; };
}
