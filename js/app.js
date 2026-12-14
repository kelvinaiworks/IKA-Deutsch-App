import { TIME_OPTIONS, BLOCKS, buildRound, localDate } from './session.js';
import * as S from './store.js';
import { VERSION } from './version.js';

const $app = document.getElementById('app');
let state = S.load();
let screen = 'home';
let pickedMinutes = state.settings.lastMinutes || 15;
let tick = null;
let wakeLock = null;
let reloadWhenHome = false;
let persisted = null; // answer of navigator.storage.persist(), shown in settings

const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const today = () => localDate();

function commit(next) { state = next; S.save(state); }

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
  const views = { home, zeit, runde, ende, einstellungen };
  $app.innerHTML = `<div class="fade">${views[screen]()}</div>`;
  if (screen === 'runde') startTicker();
}

function home() {
  const t = S.todayStats(state, today());
  const all = S.totals(state);
  const c = state.current;
  const todayLine = t.rounds
    ? `Heute geschafft: <b>${t.rounds} ${t.rounds === 1 ? 'Runde' : 'Runden'}</b>, ${minText(t.seconds)} geübt.`
    : 'Heute noch keine Runde. Schon 5 Minuten zählen.';
  return `
    <div class="bar"><span class="mute small">Deutsch</span>
      <button class="icon-btn" data-go="einstellungen">Einstellungen</button></div>
    <h1>${greeting()}, Kelvin.</h1>
    <p class="mute">${todayLine}</p>

    ${c ? `
      <button class="btn lemon-btn" data-action="resume">Runde fortsetzen (Block ${c.index + 1} von ${c.blocks.length})</button>
      <button class="btn ghost" data-action="abort">Runde beenden</button>`
    : `<button class="btn" data-go="zeit">Runde starten</button>`}

    <div class="card deep">
      <h2>Ziel: <span class="lemon">sprechen wie ein CEO</span></h2>
      <p class="mute small">Klar, flüssig, ohne Füllwörter.</p>
      <div class="stats">
        <div class="stat"><b>${all.days}</b><span>Tage geübt</span></div>
        <div class="stat"><b>${all.rounds}</b><span>Runden</span></div>
        <div class="stat"><b>${Math.round(all.seconds / 60)}</b><span>Minuten</span></div>
      </div>
    </div>

    <div class="placeholder">Streak, Level-Karte und Rang kommen in Task 3.</div>

    ${standalone ? '' : `
      <div class="card">
        <h2>Tipp: als App speichern</h2>
        <p class="small mute">Teilen-Symbol, dann "Zum Home-Bildschirm". Nur dort bleibt dein Fortschritt sicher gespeichert und die Spracherkennung funktioniert. Safari und App haben getrennte Speicher.</p>
      </div>`}`;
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
  return `
    <div class="bar"><span></span></div>
    <h1>${full ? 'Stark, Runde geschafft!' : 'Runde beendet.'}</h1>
    <p class="mute">${minText(secs)} geübt${full ? '. Bis morgen!' : '. Auch das zählt.'}</p>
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
  } else {
    S.save(state);
    show('runde');
  }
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
  },
};

$app.addEventListener('click', e => {
  const el = e.target.closest('[data-go],[data-action],[data-min]');
  if (!el) return;
  if (el.dataset.go) show(el.dataset.go);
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
  } catch (err) { toast(err.message); }
  e.target.value = '';
});

/* ---------- startup ---------- */
// A round left open from an earlier day is closed so it counts for that day.
if (state.current && state.current.date !== today()) commit(S.endRound(state));

render();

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
});
