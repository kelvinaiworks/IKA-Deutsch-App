import { TIME_OPTIONS, BLOCKS, buildRound, localDate } from './session.js';
import * as S from './store.js';
import * as G from './game.js';
import { VERSION } from './version.js';
import * as Y from './sync.js';

const $app = document.getElementById('app');
let state = S.load();
let screen = 'home';
let pickedMinutes = state.settings.lastMinutes || 15;
let tick = null;
let wakeLock = null;
let reloadWhenHome = false;
let persisted = null; // answer of navigator.storage.persist(), shown in settings
let sync = Y.loadSync();
let syncing = false;

const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const today = () => localDate();

function commit(next) {
  state = next; S.save(state);
  if (!sync.dirty) { sync = { ...sync, dirty: true }; Y.saveSync(sync); }
}

// Sends the state to GitHub when something changed. Failures stay quiet and retry later.
async function autoSync(force = false) {
  if (!sync.token || syncing || (!sync.dirty && !force)) return;
  syncing = true;
  const r = await Y.push(state, sync.token);
  syncing = false;
  sync = r.ok
    ? { ...sync, dirty: false, lastPush: Date.now(), lastError: null }
    : { ...sync, lastError: r.error };
  Y.saveSync(sync);
  if (screen === 'einstellungen') render();
  if (force) toast(r.ok ? 'An GitHub gesendet' : r.error);
}

const timeText = ms => {
  const d = new Date(ms);
  const sameDay = localDate(d) === today();
  return (sameDay ? 'heute ' : d.toLocaleDateString('de-DE') + ' ') + d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
};

/* ---------- helpers ---------- */
const mmss = s => `${Math.floor(s / 60)}:${String(Math.max(0, Math.floor(s % 60))).padStart(2, '0')}`;
const minText = s => s < 60 ? `${s} s` : `${Math.round(s / 60)} Min`;

function greeting() {
  const h = new Date().getHours();
  return h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
}

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
}

function roundPreview(minutes) {
  // No review cards exist until Task 5, so the review block is skipped while the deck is empty.
  return buildRound(minutes, { dueCards: state.cards.length === 0 ? 0 : null, date: today() });
}

async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !wakeLock) {
      wakeLock = await navigator.wakeLock.request('screen');
      wakeLock.addEventListener('release', () => { wakeLock = null; });
    }
    if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; }
  } catch (_) { /* not supported or denied: the app still works */ }
}

/* ---------- screens ---------- */
function show(name) {
  screen = name;
  clearInterval(tick);
  if (name === 'home' && reloadWhenHome) { location.reload(); return; }
  render();
  window.scrollTo(0, 0);
}

function render() {
  const views = { home, zeit, runde, ende, einstellungen, karte };
  $app.innerHTML = `<div class="fade">${views[screen]()}</div>`;
  if (screen === 'runde') startTicker();
}

function home() {
  const t = S.todayStats(state, today());
  const all = S.totals(state);
  const c = state.current;
  const todayLine = t.rounds
    ? `Heute geschafft: <b>${t.rounds} ${t.rounds === 1 ? 'Runde' : 'Runden'}</b>, ${minText(t.seconds)} geübt.`
    : 'Heute noch keine Runde.';
  return `
    <div class="bar"><span class="mute small">Deutsch</span>
      <button class="icon-btn" data-go="einstellungen">Einstellungen</button></div>
    <h1>${greeting()}, Kelvin.</h1>
    <p class="mute">${todayLine}</p>

    ${c ? `
      <button class="btn lemon-btn" data-action="resume">Runde fortsetzen (Block ${c.index + 1} von ${c.blocks.length})</button>
      <button class="btn ghost" data-action="abort">Runde beenden</button>`
    : `<button class="btn" data-go="zeit">Runde starten</button>`}

    ${statusCard()}
    ${mapCard()}
    <p class="small mute" style="text-align:center">${all.days} Tage geübt · ${all.rounds} ${all.rounds === 1 ? 'Runde' : 'Runden'} · ${Math.round(all.seconds / 60)} Minuten</p>

    ${standalone ? '' : `
      <div class="card">
        <h2>Tipp: als App speichern</h2>
        <p class="small mute">Teilen-Symbol, dann "Zum Home-Bildschirm". Nur dort bleibt dein Fortschritt sicher gespeichert und die Spracherkennung funktioniert. Safari und App haben getrennte Speicher.</p>
      </div>`}`;
}

function statusCard() {
  const st = G.streakInfo(state, today());
  const xp = G.totalXp(state);
  const r = G.rankFor(xp);
  const todayHint = st.todayCounted
    ? '<span class="lemon">Heute gezählt ✓</span>'
    : `Noch ${Math.ceil(st.todayMissingSeconds / 60)} Min, dann zählt heute`;
  return `
    <div class="card deep">
      <div class="status">
        <div><span class="flame ${st.todayCounted ? 'lit' : ''}" aria-hidden="true">🔥</span><b class="big">${st.streak}</b>
          <span class="mute small">${st.streak === 1 ? 'Tag' : 'Tage'} Streak</span></div>
        <div style="text-align:right"><span class="mute small">Rang</span><b class="rank lemon">${r.name}</b></div>
      </div>
      <div class="xpbar" role="progressbar" aria-valuenow="${Math.round(r.share * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(r.share * 100)}%"></i></div>
      <p class="small mute" style="display:flex;justify-content:space-between;gap:8px">
        <span>${xp} XP${r.next ? ` · noch ${r.toNext} bis ${r.next}` : ' · Ziel erreicht'}</span>
        <span>${st.jokers ? `🃏 ${st.jokers} Joker` : ''}</span></p>
      <p class="small" style="margin-top:8px">${todayHint}</p>
    </div>`;
}

function mapCard() {
  const n = G.nextStep(state.progress);
  const m = G.mapStats(state.progress);
  return `
    <button class="card cardbtn" data-go="karte">
      <span class="mute small">Level-Karte · ${m.levelsDone} von ${m.levelsTotal} Leveln · ${m.bossesDone} von 6 Bossen</span>
      <h2 style="margin-top:4px">${n ? `Als Nächstes: ${n.title}` : 'Alles geschafft!'}</h2>
      <span class="small mute">${n ? n.world : ''}</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>`;
}

function karte() {
  const p = state.progress;
  const next = G.nextStep(p);
  return `
    <div class="bar"><button class="icon-btn" data-go="home">‹ Zurück</button><span class="mute small">${G.mapStats(p).levelsDone} / ${G.mapStats(p).levelsTotal}</span></div>
    <h1>Level-Karte</h1>
    <p class="mute">6 Welten. Am Ende jeder Welt wartet ein Boss, ab 80 % bestanden.</p>
    ${G.WORLDS.map((w, wi) => {
      const open = G.worldUnlocked(p, wi);
      const boss = G.bossState(p, wi);
      return `
      <section class="card world ${open ? '' : 'locked'}">
        <div class="whead"><span class="wnum">${wi + 1}</span>
          <div><h2>${w.name}</h2>${w.focus ? '<span class="tag">deine Schwachstelle</span>' : ''}</div></div>
        ${open ? `<ol class="nodes">
          ${w.levels.map((t, li) => {
            const st = G.levelState(p, wi, li);
            const isNext = next && next.key === G.levelKey(w.id, li);
            return `<li class="node ${st} ${isNext ? 'next' : ''}"><button data-level="${wi}:${li}">
              <span class="dotn">${st === 'done' ? '✓' : st === 'locked' ? '🔒' : li + 1}</span>
              <span class="ntitle">${t}</span>${isNext ? '<span class="tag">jetzt</span>' : ''}</button></li>`;
          }).join('')}
          <li class="node boss ${boss}"><button data-level="${wi}:boss">
            <span class="dotn">${boss === 'done' ? '👑' : '⚔️'}</span>
            <span class="ntitle">Boss: gemischter Test + Sprech-Aufgabe</span></button></li>
        </ol>` : `<p class="small mute">🔒 Öffnet sich, wenn du den Boss von Welt ${wi} besiegst. Mit dem Einstufungstest kannst du später Welten direkt freischalten.</p>`}
      </section>`;
    }).join('')}`;
}

function zeit() {
  const r = roundPreview(pickedMinutes);
  const noCards = state.cards.length === 0;
  return `
    <div class="bar"><button class="icon-btn" data-go="home">‹ Zurück</button><span></span></div>
    <h1>Wie viel Zeit hast du heute?</h1>
    <div class="times" role="group" aria-label="Minuten wählen">
      ${TIME_OPTIONS.map(m => `<button class="time" data-min="${m}" aria-pressed="${m === pickedMinutes}">${m}<small>Min</small></button>`).join('')}
    </div>
    <div class="card">
      <h2>Deine Runde: ${r.minutes} Minuten</h2>
      <div class="mix">${r.blocks.map(b => `<i style="flex:${b.minutes};background:var(--b-${b.id})"></i>`).join('')}</div>
      <ul class="legend">
        ${r.blocks.map(b => `<li><span class="dot" style="background:var(--b-${b.id})"></span>${b.title}<span class="min">${b.minutes} Min</span></li>`).join('')}
      </ul>
      ${noCards ? '<p class="small mute">Noch keine Karten zum Wiederholen, die Zeit geht solange in Grammatik.</p>' : ''}
    </div>
    <button class="btn" data-action="start">Los geht's</button>`;
}

function runde() {
  const c = state.current;
  const b = c.blocks[c.index];
  return `
    <div class="bar"><span class="tag">Block ${c.index + 1} von ${c.blocks.length}</span>
      <button class="icon-btn" data-action="abort">Beenden</button></div>
    <div class="steps">${c.blocks.map((x, i) => `<i class="${i < c.index ? 'done' : i === c.index ? 'now' : ''}"></i>`).join('')}</div>
    <h1>${b.title}</h1>
    <p class="mute">${b.text}</p>
    <div class="timer" id="timer">
      <svg viewBox="0 0 220 220" aria-hidden="true">
        <circle cx="110" cy="110" r="100" fill="none" stroke="var(--line)" stroke-width="12"/>
        <circle id="ring" cx="110" cy="110" r="100" fill="none" stroke="var(--b-${b.id === 'sprechen' ? 'grammatik' : b.id})"
          stroke-width="12" stroke-linecap="round" stroke-dasharray="628.3" stroke-dashoffset="0"/>
      </svg>
      <div class="t"><span id="clock">${mmss(b.minutes * 60)}</span><small id="clockLabel">übrig</small></div>
    </div>
    ${b.id === 'grammatik' && G.nextStep(state.progress) ? `<div class="card"><span class="mute small">Dein Level</span><h2>${G.nextStep(state.progress).title}</h2></div>` : ''}
    <div class="placeholder">Die Übung dazu kommt in Task ${b.task}. Bis dahin läuft hier nur der Timer.</div>
    <div class="row" style="margin-top:12px">
      <button class="btn ghost" data-action="skip">Überspringen</button>
      <button class="btn" id="doneBtn" data-action="done">Fertig</button>
    </div>`;
}

function ende() {
  const last = state.history[state.history.length - 1];
  const done = last ? last.blocks.filter(b => b.done).length : 0;
  const secs = last ? S.practicedSeconds(last) : 0;
  const full = last && done === last.blocks.length;
  const gained = last ? G.roundXp(last) : 0;
  const xpNow = G.totalXp(state);
  const before = G.rankFor(xpNow - gained), after = G.rankFor(xpNow);
  const st = G.streakInfo(state, today());
  const streakLine = st.todayCounted
    ? `🔥 Streak: <b>${st.streak} ${st.streak === 1 ? 'Tag' : 'Tage'}</b>`
    : `Noch ${Math.ceil(st.todayMissingSeconds / 60)} Min echte Übung, dann zählt heute für die Streak.`;
  return `
    <div class="bar"><span></span></div>
    <h1>${full ? 'Stark, Runde geschafft!' : 'Runde beendet.'}</h1>
    <p class="mute">${minText(secs)} geübt${full ? '. Bis morgen!' : '. Auch das zählt.'}</p>
    ${after.index > before.index ? `<div class="card deep rankup"><span class="mute small">Neuer Rang</span><h2 class="lemon" style="font-size:28px">${after.name}</h2></div>` : ''}
    <div class="card deep">
      <div class="status"><b class="big lemon">+${gained} XP</b><span class="small mute">${after.next ? `noch ${after.toNext} bis ${after.next}` : 'CEO erreicht'}</span></div>
      <div class="xpbar"><i style="width:${Math.round(after.share * 100)}%"></i></div>
      <p class="small" style="margin-top:8px">${streakLine}</p>
      ${gained === 0 ? '<p class="small mute">XP gibt es für echte Übungszeit, nicht fürs Durchtippen.</p>' : ''}
    </div>
    <div class="card">
      <ul class="list">
        ${last ? last.blocks.map(b => `<li><span>${BLOCKS[b.id].title}</span>
          <span class="${b.done ? 'ok' : 'skip'}">${b.done ? '✓ ' + mmss(b.seconds) : b.seconds ? 'abgebrochen' : 'übersprungen'}</span></li>`).join('') : ''}
      </ul>
    </div>
    <button class="btn" data-go="home">Zum Start</button>`;
}

function einstellungen() {
  return `
    <div class="bar"><button class="icon-btn" data-go="home">‹ Zurück</button><span></span></div>
    <h1>Einstellungen</h1>

    <div class="card">
      <h2>Backup</h2>
      <p class="small mute">Speichert alles als Datei. Per AirDrop an den Mac schicken, dann kann Claude deinen Stand lesen. Oder in "Dateien" sichern.</p>
      <button class="btn" data-action="export">Backup speichern</button>
      <button class="btn ghost" data-action="import">Backup laden</button>
      <input type="file" id="importIn" accept="application/json,.json" hidden>
    </div>

    <div class="card">
      <h2>Mit GitHub synchronisieren</h2>
      ${sync.token ? `
        <p class="small">Status: ${syncing ? 'sendet...' : sync.lastError ? `<span class="skip">${sync.lastError}</span>` : sync.lastPush ? `<span class="ok">✓ gesendet ${timeText(sync.lastPush)}</span>` : 'verbunden, noch nichts gesendet'}</p>
        <p class="small mute">Nach jeder Runde geht dein Stand automatisch in dein privates Repo IKA-Deutsch-Daten. Claude kann ihn dort lesen.</p>
        <button class="btn" data-action="syncNow">Jetzt senden</button>
        <button class="btn ghost" data-action="syncPull">Stand von GitHub laden</button>
        <button class="btn ghost" data-action="syncRemove">Schlüssel entfernen</button>`
      : `
        <p class="small mute">Einmal einen GitHub-Schlüssel einfügen, danach wird dein Stand nach jeder Runde automatisch gesendet. Der Schlüssel bleibt nur auf diesem iPhone und kommt nie ins Backup.</p>
        <input id="tokenIn" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_..."
          style="width:100%;font:inherit;border:1px solid var(--line);border-radius:12px;padding:12px;margin:6px 0">
        <button class="btn" data-action="syncSave">Speichern und testen</button>`}
    </div>

    <div class="card">
      <h2>Speicher</h2>
      <p class="small">Dauerhafter Speicher: ${persisted === null ? 'unbekannt' : persisted ? 'ja' : 'nein'}</p>
      <p class="small">Offline bereit: ${navigator.serviceWorker?.controller ? 'ja' : 'noch nicht (App einmal schließen und neu öffnen)'}</p>
      <p class="small mute">${S.totals(state).rounds} ${S.totals(state).rounds === 1 ? 'Runde' : 'Runden'} gespeichert. Läuft als App: ${standalone ? 'ja' : 'nein (Safari)'}.</p>
    </div>

    <div class="card">
      <h2>Alles löschen</h2>
      <p class="small mute">Löscht deinen ganzen Fortschritt auf diesem iPhone. Vorher besser ein Backup speichern.</p>
      <button class="btn danger" data-action="reset">Alles löschen</button>
    </div>
    <p class="small mute" style="text-align:center">Version ${VERSION}</p>`;
}

/* ---------- running block timer ---------- */
function startTicker() {
  const update = () => {
    const c = state.current; if (!c) return;
    const b = c.blocks[c.index];
    const total = b.minutes * 60;
    const elapsed = (Date.now() - c.blockStartedAt) / 1000;
    const left = total - elapsed;
    const clock = document.getElementById('clock'); if (!clock) return;
    const ring = document.getElementById('ring');
    if (left > 0) {
      clock.textContent = mmss(Math.ceil(left));
      ring.style.strokeDashoffset = String(628.3 * (elapsed / total));
    } else {
      clock.textContent = 'Zeit um';
      document.getElementById('clockLabel').textContent = `+${mmss(-left)}`;
      document.getElementById('timer').classList.add('over');
      ring.style.strokeDashoffset = '628.3';
      const btn = document.getElementById('doneBtn');
      if (btn && btn.textContent !== 'Weiter') btn.textContent = 'Weiter';
    }
  };
  update();
  tick = setInterval(update, 250);
}

/* ---------- actions ---------- */
function nextOrEnd() {
  if (S.isRoundOver(state)) {
    commit(S.endRound(state));
    keepAwake(false);
    show('ende');
    autoSync();
  } else {
    S.save(state);
    show('runde');
  }
}

function levelTap(ref) {
  const [wi, li] = ref.split(':');
  const w = G.WORLDS[+wi];
  if (li === 'boss') {
    const st = G.bossState(state.progress, +wi);
    toast(st === 'locked' ? 'Erst alle Level dieser Welt schaffen.' : `Boss ${w.name}: kommt mit den Übungen (Task 4).`);
    return;
  }
  const st = G.levelState(state.progress, +wi, +li);
  toast(st === 'locked' ? 'Gesperrt: erst das Level davor schaffen.' : `${w.levels[+li]}: Übungen kommen in Task 4.`);
}

const actions = {
  start() {
    commit(S.startRound(state, roundPreview(pickedMinutes)));
    keepAwake(true);
    show('runde');
  },
  resume() {
    // Time while the app was closed does not count: restart the clock for this block.
    commit({ ...state, current: { ...state.current, blockStartedAt: Date.now() } });
    keepAwake(true);
    show('runde');
  },
  done() { state = S.finishBlock(state, true); nextOrEnd(); },
  skip() { state = S.finishBlock(state, false); nextOrEnd(); },
  abort() {
    if (!confirm('Runde jetzt beenden? Was du schon geübt hast, bleibt gespeichert.')) return;
    let s = state;
    if (screen === 'runde') s = S.finishBlock(s, false);
    commit(S.endRound(s));
    keepAwake(false);
    show('ende');
    autoSync();
  },
  async export() {
    const name = S.backupFileName(today());
    const file = new File([S.toBackup(state)], name, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title: name });
        return;
      }
    } catch (e) { if (e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(file); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    toast('Backup gespeichert');
  },
  import() { document.getElementById('importIn').click(); },
  reset() {
    if (!confirm('Wirklich alles löschen? Das kann nicht rückgängig gemacht werden.')) return;
    commit(S.emptyState());
    toast('Alles gelöscht');
    show('home');
    autoSync();
  },
  async syncSave() {
    const token = (document.getElementById('tokenIn')?.value || '').trim();
    if (!token) { toast('Bitte zuerst den Schlüssel einfügen.'); return; }
    toast('Teste Schlüssel...');
    const t = await Y.testToken(token);
    if (!t.ok) { toast(t.error); return; }
    sync = { ...sync, token, dirty: true, lastError: null };
    Y.saveSync(sync);
    render();
    autoSync(true);
  },
  syncNow() { autoSync(true); },
  async syncPull() {
    try {
      const next = await Y.pull(sync.token);
      if (!confirm(`Stand von GitHub mit ${next.history.length} Runden laden? Dein Stand auf diesem iPhone wird ersetzt.`)) return;
      state = next; S.save(state);
      sync = { ...sync, dirty: false }; Y.saveSync(sync);
      toast('Stand geladen');
      show('home');
    } catch (err) { toast(err.message); }
  },
  syncRemove() {
    if (!confirm('Schlüssel von diesem iPhone entfernen? Dein Stand wird dann nicht mehr gesendet.')) return;
    sync = Y.emptySync(); Y.saveSync(sync);
    render();
  },
};

$app.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-action],[data-min],[data-level]');
  if (!el) return;
  if (el.dataset.go) show(el.dataset.go);
  else if (el.dataset.level) levelTap(el.dataset.level);
  else if (el.dataset.min) { pickedMinutes = Number(el.dataset.min); render(); }
  else actions[el.dataset.action]?.();
});

$app.addEventListener('change', async e => {
  if (e.target.id !== 'importIn') return;
  const f = e.target.files[0]; if (!f) return;
  try {
    const next = S.parseBackup(await f.text());
    if (!confirm(`Backup mit ${next.history.length} Runden laden? Dein aktueller Stand wird ersetzt.`)) return;
    commit(next);
    toast('Backup geladen');
    show('home');
    autoSync();
  } catch (err) { toast(err.message); }
  e.target.value = '';
});

/* ---------- startup ---------- */
// A round left open from an earlier day is closed so it counts for that day.
if (state.current && state.current.date !== today()) commit(S.endRound(state));

render();
autoSync(); // catch up on rounds that could not be sent last time
window.addEventListener('online', () => autoSync());

(async () => {
  try { persisted = navigator.storage?.persist ? await navigator.storage.persist() : null; } catch (_) {}
})();

// Offline support. A new version takes over in the background and is loaded on the next home screen.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  let first = !navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (first) { first = false; return; }
    if (screen === 'home') location.reload(); else reloadWhenHome = true;
  });
}

document.addEventListener('visibilitychange', () => {
  // iOS drops the wake lock when the app goes to the background; ask again on return.
  if (document.visibilityState === 'visible' && screen === 'runde') keepAwake(true);
  if (document.visibilityState === 'visible') autoSync();
});
