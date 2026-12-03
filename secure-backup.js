/* =====================================================================
   Sakura & Jade – Verschlüsselte Backups 🔐
   AES-256-GCM, Schlüssel per PBKDF2-SHA-256 (600.000 Runden) aus deinem Passwort.
   Komplett offline (Web Crypto des Browsers/Handys). Das Passwort wird nie gespeichert –
   höchstens bis zum Schließen oder Sperren der App im Arbeitsspeicher gehalten.
   ===================================================================== */

const ENC = { pw: null, needPw: false };
const ENC_ITER = 600000, ENC_MAX_ITER = 5000000;
const encOn = () => S.settings.encBackup !== false; // Standard: an
const cryptoOk = () => !!(window.crypto && crypto.subtle && window.isSecureContext !== false);
function b64enc(u8) { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); }
function b64dec(str) { const s = atob(String(str || '')), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
async function encKey(pw, salt, iter) {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function encryptText(text, pw) {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await encKey(pw, salt, ENC_ITER), ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)));
  return JSON.stringify({ app: 'sakura-jade', enc: 'aes-256-gcm', kdf: 'pbkdf2-sha256', iter: ENC_ITER, salt: b64enc(salt), iv: b64enc(iv), exported: new Date().toISOString(), data: b64enc(ct) });
}
async function decryptText(obj, pw) {
  const iter = Math.min(ENC_MAX_ITER, Math.max(100000, +obj.iter || ENC_ITER));
  const key = await encKey(pw, b64dec(obj.salt), iter);
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64dec(obj.iv) }, key, b64dec(obj.data)); // wirft bei falschem Passwort
  return new TextDecoder().decode(pt);
}
const isEncrypted = obj => obj && obj.app === 'sakura-jade' && obj.enc === 'aes-256-gcm' && obj.data && obj.salt && obj.iv;

/* Passwort abfragen (beim ersten Mal doppelt) und für diese Sitzung merken */
function withPw(fn, why) {
  if (!cryptoOk()) { toast('Verschlüsselung braucht eine sichere Verbindung (https oder die installierte App).', 5000); return; }
  if (ENC.pw) { fn(ENC.pw); return; }
  setTimeout(() => openModal({
    title: '🔐 Backup-Passwort', okText: why || 'Verschlüsseln',
    body: `<p class="sm muted">Das Backup wird mit diesem Passwort verschlüsselt. Ohne Passwort kann niemand die Datei lesen – <b>auch du nicht</b>. Die App speichert es nirgends.</p>
      <div class="form-grid mt"><div class="full"><label class="f">Passwort (mind. 8 Zeichen)</label><input type="password" name="pw" minlength="8" autocomplete="new-password" autofocus></div>
      <div class="full"><label class="f">Passwort wiederholen</label><input type="password" name="pw2" autocomplete="new-password"></div>
      <label class="full row" style="cursor:pointer"><input type="checkbox" name="keep" checked> <span class="sm">Bis zum Schließen/Sperren der App merken</span></label></div>
      <p class="xs pink-t mt">Tipp: Notiere es in deinem Passwort-Manager. Vergessen = Backup verloren.</p>`,
    onOk: f => {
      const pw = f.pw.value; if (pw.length < 8) { toast('Bitte mindestens 8 Zeichen.'); return false; }
      if (pw !== f.pw2.value) { toast('Die Passwörter stimmen nicht überein.'); return false; }
      if (f.keep.checked) ENC.pw = pw; ENC.needPw = false; fn(pw);
    }
  }), 0);
}
function askDecrypt(obj, done) {
  if (!cryptoOk()) { toast('Entschlüsseln braucht eine sichere Verbindung (https oder die installierte App).', 5000); return; }
  setTimeout(() => openModal({
    title: '🔐 Verschlüsseltes Backup', okText: 'Entschlüsseln',
    body: `<p class="sm muted">Dieses Backup ist verschlüsselt${obj.exported ? ` (erstellt ${esc(fmtDate(dkey(new Date(obj.exported))))})` : ''}. Gib das Passwort ein, mit dem es gesichert wurde.</p>
      <label class="f mt">Passwort</label><input type="password" name="pw" autocomplete="current-password" autofocus>`,
    onOk: f => {
      const pw = f.pw.value; if (!pw) return false;
      toast('Entschlüssele …', 1500);
      decryptText(obj, pw).then(txt => { if (!ENC.pw) ENC.pw = pw; done(txt); }).catch(() => { toast('Falsches Passwort – oder die Datei ist beschädigt.', 4000); askDecrypt(obj, done); });
    }
  }), 0);
}

/* ---------- Export & Teilen ---------- */
{
  const exp0 = exportBackup, share0 = shareBackup;
  const mark = () => { S.settings.lastBackup = Date.now(); save(); if (current === 'settings') render(); };
  exportBackup = () => {
    if (!encOn()) return exp0();
    withPw(async pw => {
      try { const t = await encryptText(backupText(), pw); downloadFile(backupName(), 'application/json', t); mark(); toast('🔐 Verschlüsseltes Backup gespeichert'); }
      catch (_) { toast('Verschlüsseln fehlgeschlagen.'); }
    });
  };
  shareBackup = () => {
    if (!encOn()) return share0();
    if (IS_NATIVE) { exportBackup(); return; }
    withPw(async pw => {
      try {
        const file = new File([await encryptText(backupText(), pw)], backupName(), { type: 'application/json' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'Sakura & Jade Backup (verschlüsselt)' }); mark(); }
        else { toast('Teilen wird hier nicht unterstützt – Datei wird heruntergeladen.'); exportBackup(); }
      } catch (e) { if (e.name === 'NotAllowedError') exportBackup(); else if (e.name !== 'AbortError') toast('Teilen fehlgeschlagen.'); }
    });
  };
}

/* ---------- Verknüpfte Datei (Laptop) ebenfalls verschlüsseln ---------- */
{
  const fw0 = flWrite;
  flWrite = async force => {
    if (!encOn()) return fw0(force);
    if (!FL.handle || !FL.ok || !S) return;
    if (!ENC.pw) { ENC.needPw = true; return; } // wartet, bis das Passwort einmal eingegeben wurde
    if (!force && Date.now() - FL.last < 15000) { clearTimeout(FL.t); FL.t = setTimeout(() => flWrite(true), 15000 - (Date.now() - FL.last) + 50); return; }
    if (FL.busy) return; FL.busy = true;
    try { const t = await encryptText(backupText(), ENC.pw), w = await FL.handle.createWritable(); await w.write(t); await w.close(); FL.last = Date.now(); }
    catch (e) { FL.ok = false; }
    FL.busy = false; if (current === 'settings') { const el = $('#fl-state'); if (el) el.innerHTML = flState() + encFlNote(); }
  };
  A['fl-now'] = async () => {
    if (encOn() && !ENC.pw) { withPw(async () => { await flWrite(true); toast(FL.ok ? '🔐 Verschlüsselt gespeichert ✓' : 'Zugriff fehlt'); render(); }, 'Speichern'); return; }
    await flWrite(true); toast(FL.ok ? 'Gespeichert ✓' : 'Zugriff fehlt'); render();
  };
}
const encFlNote = () => encOn() && FL.handle ? (ENC.pw ? ' · 🔐 verschlüsselt' : ' · <span class="pink-t">🔐 wartet auf Passwort – einmal „Jetzt speichern“ tippen</span>') : '';

/* ---------- Import: verschlüsselte Backups erkennen ---------- */
{
  const imp0 = importBackupText;
  importBackupText = (text, mode) => {
    let obj = null; try { obj = JSON.parse(text); } catch (_) { }
    if (isEncrypted(obj)) { askDecrypt(obj, plain => imp0(plain, mode)); return true; }
    return imp0(text, mode);
  };
}

/* ---------- Einstellungen & Sperre ---------- */
function encSettingLine() {
  return `<label class="row mt" style="cursor:pointer;gap:8px"><input type="checkbox" ${encOn() ? 'checked' : ''} data-change="enc-toggle"> <span class="sm"><b>🔐 Backups mit Passwort verschlüsseln</b> <span class="xs muted">(empfohlen, wenn du Backups verschickst oder in einer Cloud ablegst)</span></span></label>
    ${encOn() ? `<p class="xs muted" style="margin-top:4px">${ENC.pw ? '✓ Passwort für diese Sitzung gemerkt. <button class="link" data-act="enc-forget">Vergessen</button>' : 'Beim nächsten Backup fragt die App nach dem Passwort.'}</p>` : ''}`;
}
A['enc-toggle'] = (d, el) => { S.settings.encBackup = el.checked; if (!el.checked) ENC.pw = null; save(); render(); toast(el.checked ? '🔐 Backups werden ab jetzt verschlüsselt' : 'Backups werden unverschlüsselt gespeichert'); };
A['enc-forget'] = () => { ENC.pw = null; render(); toast('Passwort vergessen'); };
{ const ls0 = lockShow; lockShow = (...a) => { ENC.pw = null; return ls0(...a); }; }
