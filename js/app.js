import { TIME_OPTIONS, BLOCKS, buildRound, localDate, dayIndex, isLoudDay } from './session.js';
import * as S from './store.js';
import * as G from './game.js';
import { VERSION } from './version.js';
import * as Y from './sync.js';
import * as D from './drill.js';
import * as C from './cards.js';
import { TOPICS, LEVEL_TOPIC } from './content/wissen.js';
import * as P from './speak.js';
import { SITUATIONS, BOSS_THEMEN, topicFor as speakTopic } from './content/themen.js';
import * as R from './reading.js';
import * as A from './aloud.js';
import * as Q from './syn.js';
import { SYN } from './content/synonyme.js';
import * as E from './esel.js';
import { ESEL } from './content/esel.js';
import { TEXTE, THEMEN, LANG } from './content/texte.js';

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
let topicId = null;    // open explanation topic
let topicBack = 'wissen';
let lese = null;       // the reading check in progress
let scroller = null;   // the teleprompter in progress
let flash = null;      // the synonym flashcards in progress
let talk = null;       // the speaking challenge in progress
let drill = null;      // the level, boss or test being played (not stored: closing the app restarts it)
let autoNext = null;   // timer that moves on after a right answer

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

// Daily reminder. The private half of this key pair is a secret in IKA-Deutsch-Daten; this half is public.
const VAPID_PUBLIC = 'BAR6n25F1UOKuFZbMiPPeUmqLYkDDLrukvkk1qAPBH_SQkDliVG9e-6RNZoWlWwGg6bYjfi3FRiNmu8Rw-8rLyw';
const pushReady = () => 'PushManager' in window && 'Notification' in window && 'serviceWorker' in navigator;
const b64uBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));

const pushZeiten = () => ({ morgen: 8, abend: 20, ...(sync.pushZeiten || {}) });

function hourSelect(slot, label, hours) {
  const cur = pushZeiten()[slot];
  return `<label class="small" style="display:flex;justify-content:space-between;align-items:center;margin:8px 0">${label}
    <select data-zeit="${slot}" style="font:inherit;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:transparent">
      ${hours.map(h => `<option value="${h}" ${h === cur ? 'selected' : ''}>${h} Uhr</option>`).join('')}
      <option value="" ${cur === null ? 'selected' : ''}>aus</option>
    </select></label>`;
}

// Sends the current push address plus the chosen hours to GitHub (push.json).
async function sendPush(sub) {
  const r = await Y.savePush(sub.toJSON(), pushZeiten(), sync.token);
  if (r.ok) { sync = { ...sync, pushEndpoint: sub.endpoint }; Y.saveSync(sync); }
  return r;
}

function pushCard() {
  let body;
  if (!standalone || !pushReady()) body = '<p class="small mute">Mitteilungen gehen nur in der App vom Home-Bildschirm, nicht in Safari.</p>';
  else if (!sync.token) body = '<p class="small mute">Zuerst oben den GitHub-Schlüssel speichern. Darüber sieht die Erinnerung, ob du heute schon geübt hast.</p>';
  else if (Notification.permission === 'denied') body = '<p class="small"><span class="skip">Mitteilungen sind blockiert.</span> In den iPhone-Einstellungen unter Mitteilungen die App "Deutsch" erlauben, dann hier neu verbinden.</p><button class="btn ghost" data-action="pushOn">Neu verbinden</button>';
  else if (sync.pushAt && Notification.permission === 'granted') body = `
    <p class="small"><span class="ok">✓ An</span> seit ${timeText(sync.pushAt)}</p>
    ${hourSelect('morgen', 'Morgens', [5, 6, 7, 8, 9, 10, 11, 12])}
    ${hourSelect('abend', 'Abends', [16, 17, 18, 19, 20, 21, 22])}
    <p class="small mute">Nur, wenn du an dem Tag noch nicht geübt hast. Die Mitteilung kann bis zu 30 Minuten später kommen.</p>
    <button class="btn" data-action="pushTest">Test-Mitteilung</button>
    <button class="btn ghost" data-action="pushOn">Neu verbinden</button>`;
  else body = `
    <p class="small mute">Morgens eine Erinnerung, abends eine zweite, wenn deine Streak in Gefahr ist. Die Uhrzeiten stellst du danach hier ein. Hast du schon geübt, kommt nichts.</p>
    <button class="btn" data-action="pushOn">Mitteilungen erlauben</button>`;
  return `<div class="card"><h2>Erinnerung</h2>${body}</div>`;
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
  // No due cards: the review block is skipped and its time goes to grammar.
  return buildRound(minutes, { dueCards: C.dueCount(state.cards, today()), date: today(), lautDone: loudDone() });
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
  if (name !== screen) { stopAudio(true); stopScroll(); }
  screen = name;
  clearInterval(tick);
  clearTimeout(autoNext);
  if (name === 'home' && !state.current) keepAwake(false);
  if (name === 'home' && reloadWhenHome) { location.reload(); return; }
  render();
  window.scrollTo(0, 0);
}

function render() {
  const views = { home, zeit, runde, ende, einstellungen, karte, ueben, wissen, thema, sprechen, lesen, tempo, skala, synonyme, karten, esel };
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
    ${!c && C.dueCount(state.cards, today()) ? `
      <div class="card">
        <h2>Wiederholung: ${C.dueCount(state.cards, today())} ${C.dueCount(state.cards, today()) === 1 ? 'Karte' : 'Karten'} fällig</h2>
        <p class="small mute">Kommt auch automatisch in deiner nächsten Runde.</p>
        <button class="btn ghost" data-action="playReview">Jetzt wiederholen</button>
      </div>` : ''}
    ${state.progress.placement ? '' : `
      <div class="card">
        <h2>Einstufungstest</h2>
        <p class="small mute">21 Aufgaben zu Artikeln, Fällen und Satzbau, ca. 5 Minuten. Danach weißt du, wo du stehst. Schaffst du 6 von 7 in einer Welt, öffnet sich die nächste sofort.</p>
        <button class="btn lemon-btn" data-action="placement">Test starten</button>
      </div>`}
    ${mapCard()}
    ${c ? '' : `<button class="card cardbtn" data-action="readStart">
      <h2 style="margin:0">Lese-Check</h2>
      <span class="small mute">${nextRead() ? `Nächster Text: ${nextRead().titel}` : 'Alle Texte gelesen'}</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>`}
    <button class="card cardbtn" data-action="skala">
      <h2 style="margin:0">Dein Lesetempo</h2>
      <span class="small mute">Skala und Verlauf: wo du stehst, was gut ist</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
    ${c ? '' : `<button class="card cardbtn" data-action="freeGrammar">
      <h2 style="margin:0">Grammatik-Training</h2>
      <span class="small mute">Nur Aufgaben, ohne Runde, so lange du willst</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>`}
    <button class="card cardbtn" data-go="synonyme">
      <h2 style="margin:0">Synonym-Trainer</h2>
      <span class="small mute">${synLine()}</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
    <button class="card cardbtn" data-go="esel">
      <h2 style="margin:0">Eselsbrücken-Trainer</h2>
      <span class="small mute">${eselLine()}</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
    <button class="card cardbtn" data-go="wissen">
      <h2 style="margin:0">Erklärungen</h2>
      <span class="small mute">Fälle, Artikel, Satzbau, Rechtschreibung</span>
      <span class="chev" aria-hidden="true">›</span>
    </button>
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
        ${open && !D.hasContent(wi) ? '<p class="small mute">Übungen für diese Welt kommen in Task 10.</p>' : ''}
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
            <span class="ntitle">Boss: ${D.BOSS_SIZE} gemischte Aufgaben</span></button></li>
        </ol>` : `<p class="small mute">🔒 Öffnet sich, wenn du den Boss von Welt ${wi} besiegst. ${p.placement ? '' : 'Oder schalte sie mit dem Einstufungstest direkt frei.'}</p>`}
      </section>`;
    }).join('')}`;
}

function zeit() {
  const r = roundPreview(pickedMinutes);
  const noCards = C.dueCount(state.cards, today()) === 0;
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
      ${noCards ? '<p class="small mute">Heute sind keine Karten fällig, die Zeit geht in Grammatik.</p>' : ''}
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
    ${b.id === 'grammatik' ? grammarCard() : b.id === 'wiederholung' ? reviewCard() : b.id === 'sprechen' ? talkCard() : b.id === 'lesen' ? readCard() : b.id === 'autoscroll' ? scrollCard() : b.id === 'synonyme' ? synCard() : `<div class="placeholder">Die Übung dazu kommt in Task ${b.task}. Bis dahin läuft hier nur der Timer.</div>`}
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
        ${last ? last.blocks.map(b => `<li><span>${BLOCKS[b.id]?.title || 'Früherer Block'}</span>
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

    ${pushCard()}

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

/* ---------- exercises: levels, boss, placement test ---------- */

const md = s => s.replace(/\*(.+?)\*/g, '<b>$1</b>');
const plain = s => s.replace(/\*/g, '');

// The blank, or after answering the right word in it (capital at sentence start).
function blankHtml(s, opt, cls) {
  let word = opt.startsWith('-') ? opt.slice(1) : opt;
  if (s.startsWith('___')) word = word.charAt(0).toUpperCase() + word.slice(1);
  return md(s).replace('___', `<span class="${cls}">${word}</span>`);
}

function grammarCard() {
  const n = G.nextStep(state.progress);
  if (!n || !D.hasContent(n.wi)) return '<div class="placeholder">Für diese Welt kommen die Übungen in Task 10. Bis dahin läuft hier nur der Timer.</div>';
  return `
    <div class="card">
      <span class="mute small">${n.type === 'boss' ? 'Boss-Kampf' : 'Dein Level'} · ${n.world}</span>
      <h2>${n.title}</h2>
      <button class="btn lemon-btn" data-action="playNext">${n.type === 'boss' ? 'Boss starten' : 'Level starten'}</button>
      <p class="small mute">Die Uhr läuft weiter. Ist der Block um, mach das Level trotzdem fertig.</p>
    </div>`;
}

function reviewCard() {
  const st = C.deckStats(state.cards, today());
  if (!st.due) return `<div class="placeholder">Alles wiederholt für heute. ${st.total} ${st.total === 1 ? 'Karte' : 'Karten'} im Kasten, ${st.mastered} sitzen fest. Tipp auf Fertig.</div>`;
  return `
    <div class="card">
      <span class="mute small">Wiederholung</span>
      <h2>${st.due} ${st.due === 1 ? 'Karte' : 'Karten'} fällig</h2>
      <button class="btn lemon-btn" data-action="playReview">Wiederholung starten</button>
      <p class="small mute">Sätze, die du falsch hattest. Richtig = Karte kommt erst in ein paar Tagen wieder.</p>
    </div>`;
}

// Drills that start from the home screen, not from the level map.
const HOME_KINDS = ['test', 'review', 'frei', 'syn', 'synfrei', 'esel', 'eselfrei'];
const isSyn = kind => kind === 'syn' || kind === 'synfrei';
const isEsel = kind => kind === 'esel' || kind === 'eselfrei';

function startDrill(kind, wi, li, fromRound) {
  const items = kind === 'test' ? D.placementItems() : kind === 'review' ? C.reviewItems(state.cards, today())
    : kind === 'frei' ? D.freeItems(state.progress.mistakes)
    : kind === 'syn' ? Q.testItems(Q.packById(wi)) : kind === 'synfrei' ? Q.practiceItems(state.progress.syn)
    : kind === 'esel' ? E.testItems(E.packById(wi)) : kind === 'eselfrei' ? E.practiceItems(state.progress.esel)
    : kind === 'boss' ? D.bossItems(wi) : D.levelItems(wi, li);
  if (!items.length) { toast('Gerade nichts zu üben.'); return; }
  const info = kind === 'esel'
    ? { title: `Test: ${E.packById(wi).titel}`, world: 'Eselsbrücken',
        rule: `${items.length} Aufgaben. Erst fragt die App jede Eselsbrücke ab, dann benutzt du sie in einem Beispiel. Bestanden ab 80 %.`,
        tip: 'Sag dir die Eselsbrücke bei jeder Aufgabe kurz im Kopf vor. Danach kommt sie automatisch in deine Wiederholung.' }
    : kind === 'eselfrei'
    ? { title: 'Eselsbrücken gemischt', world: 'Eselsbrücken', rule: `${items.length} Aufgaben aus allen Paketen, die du schon geschafft hast.`,
        tip: 'Gemischt ist schwerer als ein Thema am Stück, und genau deshalb bleibt es besser.' }
    : kind === 'syn'
    ? { title: `Test: ${Q.packById(wi).titel}`, world: 'Synonyme',
        rule: 'Erst 10 Fragen: Welches Synonym passt? Dann 10 Sätze: Welches Wort gehört in die Lücke? Bestanden ab 80 %.',
        tip: 'Danach kommen die Wörter automatisch in deine Wiederholung, nach 3, 7, 14 und 30 Tagen. So bleiben sie.' }
    : kind === 'synfrei'
    ? { title: 'Wörter üben', world: 'Synonyme', rule: `${items.length} Aufgaben aus allen Wörtern, die du schon gelernt hast.`,
        tip: 'Bau eins davon heute in ein echtes Gespräch ein. Dann gehört es dir.' }
    : kind === 'frei'
    ? { title: 'Grammatik-Training', world: 'Artikel, Fälle, Satzbau',
        rule: 'Aufgaben aus allen drei Welten, bunt gemischt und ohne Ende. Hör auf, wann du willst, mit "Beenden". Deine Fehler landen in der Wiederholung.',
        tip: 'Sätze, die du früher falsch hattest, kommen öfter dran.' }
    : kind === 'review'
    ? { title: 'Wiederholung', world: 'gemischt',
        rule: `${items.length} ${items.length === 1 ? 'Satz' : 'Sätze'} von früher, bunt gemischt. Richtig: Die Karte kommt erst nach 3, 7, 14, dann 30 Tagen wieder. Falsch: morgen nochmal.`,
        tip: 'Erst selbst überlegen, dann tippen. Genau dieses Abrufen macht das Wissen dauerhaft.' }
    : kind === 'test'
    ? { title: 'Einstufungstest', world: 'Artikel, Fälle, Satzbau',
        rule: '21 Aufgaben, gemischt aus den drei Welten. Kein Zeitdruck. Raten ist okay, aber ehrlich bleiben: Dann startest du an der richtigen Stelle.',
        tip: 'Ab 6 von 7 Punkten in einer Welt öffnet sich die nächste Welt sofort.' }
    : kind === 'boss'
      ? { title: `Boss: ${G.WORLDS[wi].name}`, world: G.WORLDS[wi].name,
          rule: `${D.BOSS_SIZE} gemischte Aufgaben aus allen Leveln dieser Welt. Bestanden ab 80 %. Dann öffnet sich die nächste Welt.`,
          tip: 'Die Sprech-Aufgabe zum Boss kommt mit der Sprech-Challenge (Task 6).' }
      : D.levelInfo(wi, li);
  drill = { kind, wi, li, info, fromRound, view: 'rule', run: D.newRun(items, { retry: kind !== 'test' }), prep: null, ans: null, result: null };
  show('ueben');
}

function prepItem() {
  const it = D.currentItem(drill.run);
  drill.prep = it.t === 'c' ? { order: D.choiceOrder(it) } : { pool: D.chipOrder(it), picked: [] };
  drill.ans = null;
}

function pickOption(i) {
  if (drill.ans) return;
  const it = D.currentItem(drill.run);
  drill.prep.chosen = i;
  settle(it.o[i] === it.a);
}

function settle(correct) {
  if (drill.ans) return;
  // Keep the answered item: after answer() the run already points at the next one.
  drill.ans = { correct, item: D.currentItem(drill.run) };
  drill.run = D.answer(drill.run, correct);
  render();
  if (correct) autoNext = setTimeout(nextItem, 1300);
}

function nextItem() {
  clearTimeout(autoNext);
  if (!drill || !drill.ans) return;
  if (D.isOver(drill.run)) {
    if (drill.kind !== 'frei') return finishDrill();
    drill.run = D.extendRun(drill.run, D.freeItems(state.progress.mistakes));
  }
  prepItem();
  render();
}

function finishDrill() {
  const date = today();
  const sc = D.score(drill.run);
  let progress = state.progress, newlyPassed = false, placement = null;
  let cards = state.cards;
  if (drill.kind === 'syn') {
    const r = Q.recordTest(progress.syn, cards, Q.packById(drill.wi), drill.run, date);
    progress = { ...progress, syn: r.syn }; cards = r.cards; newlyPassed = r.newlyPassed;
  } else if (drill.kind === 'esel') {
    const r = E.recordTest(progress.esel, cards, E.packById(drill.wi), drill.run, date);
    progress = { ...progress, esel: r.esel }; cards = r.cards; newlyPassed = r.newlyPassed;
  } else if (drill.kind === 'synfrei' || drill.kind === 'eselfrei') {
    // Practice only: the review cards keep their own rhythm.
  } else if (drill.kind === 'frei') {
    progress = D.recordMistakes(progress, drill.run);
  } else if (drill.kind === 'review') {
    drill.run.items.forEach((it, i) => { cards = C.grade(cards, it.id, !!drill.run.first[i], date); });
  } else if (drill.kind === 'test') {
    placement = D.placementResult(drill.run);
    progress = D.applyPlacement(progress, placement, date);
    progress = D.recordMistakes(progress, drill.run);
  } else {
    const r = drill.kind === 'boss'
      ? D.recordBoss(progress, drill.wi, drill.run, date)
      : D.recordLevel(progress, drill.wi, drill.li, drill.run, date);
    progress = r.progress; newlyPassed = r.newlyPassed;
    if (drill.kind === 'level' && sc.passed) {
      const rightIds = drill.run.items.filter((_, i) => drill.run.first[i]).map(it => it.id);
      cards = C.addKeepers(cards, rightIds, date);
    }
  }
  cards = C.syncFromMistakes(cards, progress.mistakes, date);
  const xpBefore = G.totalXp(state);
  commit({ ...state, progress, cards });
  drill.result = { ...sc, newlyPassed, placement, xp: G.totalXp(state) - xpBefore, wrong: D.mistakes(drill.run) };
  drill.view = 'result';
  render();
  window.scrollTo(0, 0);
  autoSync();
}

function leaveDrill() {
  const back = drill.fromRound && state.current ? 'runde' : isSyn(drill.kind) ? 'synonyme' : isEsel(drill.kind) ? 'esel' : HOME_KINDS.includes(drill.kind) ? 'home' : 'karte';
  drill = null;
  show(back);
}

function solution(it) {
  if (it.t === 'o') return D.orderSentence(it);
  return it.s.includes('___') ? plain(D.fill(it.s, it.a)) : `${plain(it.s)} <b>${it.a}</b>`;
}

function ueben() {
  const d = drill;
  const backLabel = d.fromRound && state.current ? '‹ Runde' : isSyn(d.kind) ? '‹ Synonyme' : isEsel(d.kind) ? '‹ Eselsbrücken' : HOME_KINDS.includes(d.kind) ? '‹ Start' : '‹ Karte';
  if (d.view === 'rule') return `
    <div class="bar"><button class="icon-btn" data-action="drillQuit">${backLabel}</button><span class="mute small">${d.info.world}</span></div>
    <h1>${d.info.title}</h1>
    <div class="card"><p>${d.info.rule}</p></div>
    <div class="card tipcard"><span class="small"><b>${d.kind === 'level' ? 'Eselsbrücke' : 'Gut zu wissen'}</b></span><p>${d.info.tip}</p></div>
    ${d.kind === 'level' && topicFor(d.wi, d.li) ? `<button class="linkbtn" data-topic="${topicFor(d.wi, d.li)}">Ausführlich erklärt: ${TOPICS.find(t => t.id === topicFor(d.wi, d.li)).title} ›</button>` : ''}
    <button class="btn" data-action="drillGo">Los geht's (${d.run.items.length} Aufgaben)</button>
    ${d.fromRound ? '' : '<p class="small mute" style="text-align:center">Außerhalb einer Runde gibt es Level-XP, aber keine Minuten für die Streak.</p>'}`;

  if (d.view === 'result') return resultView();

  const run = d.run, a = d.ans, it = a ? a.item : D.currentItem(run);
  const pos = Math.min(run.pos + (a ? 0 : 1), run.queue.length);
  const again = run.pos >= run.items.length && !a;
  let body;
  if (it.t === 'c') {
    const hasBlank = it.s.includes('___');
    const sentence = !hasBlank ? md(it.s)
      : a ? blankHtml(it.s, it.a, 'hl ok')
      : md(it.s).replace('___', '<span class="blank">___</span>');
    body = `
      <p class="qs">${sentence}</p>
      <div class="opts ${it.o.every(o => o.length <= 7) ? 'short' : ''}">
        ${d.prep.order.map(i => {
          const cls = !a ? '' : it.o[i] === it.a ? 'right' : i === d.prep.chosen ? 'wrong' : 'dim';
          return `<button class="opt ${cls}" data-pick="${i}" ${a ? 'disabled' : ''}>${it.o[i]}</button>`;
        }).join('')}
      </div>`;
  } else {
    const p = d.prep;
    body = `
      <p class="mute small">Tipp die Teile in die richtige Reihenfolge.</p>
      <div class="built ${a ? (a.correct ? 'good' : 'bad') : ''}">
        <span class="chip fixed">${it.start}</span>
        ${p.picked.map((ci, k) => `<button class="chip" ${a ? 'disabled' : `data-unpick="${k}"`}>${it.w[ci]}</button>`).join('')}
        ${!a && p.picked.length < it.w.length ? '<span class="chip ghostchip">…</span>' : ''}
      </div>
      ${a ? '' : `
      <div class="pool">${p.pool.map(ci => p.picked.includes(ci) ? '' : `<button class="chip" data-chip="${ci}">${it.w[ci]}</button>`).join('')}</div>
      <button class="btn" data-action="check" ${p.picked.length < it.w.length ? 'disabled' : ''}>Prüfen</button>`}`;
  }
  const feedback = !a ? '' : `
    <div class="fb ${a.correct ? 'ok' : 'bad'}">
      <b>${a.correct ? 'Richtig!' : 'Nicht ganz.'}</b>
      ${!a.correct && (it.t === 'o' || !it.s.includes('___')) ? `<p>Richtig: ${solution(it)}</p>` : ''}
      <p class="small">${it.e}</p>
      ${!a.correct && itemTopic(it) ? `<button class="linkbtn" data-topic="${itemTopic(it)}">Erklärung ansehen ›</button>` : ''}
    </div>
    <button class="btn ${a.correct ? 'ghost' : ''}" data-action="next">Weiter</button>`;
  return `
    <div class="bar"><button class="icon-btn" data-action="drillQuit">${backLabel}</button>${d.kind === 'frei' ? `<span class="mute small">${D.score(run).right} richtig · <button class="linkbtn" data-action="freiStop">Beenden</button></span>` : `<span class="mute small">${pos} / ${run.queue.length}</span>`}</div>
    ${d.kind === 'frei' ? '' : `<div class="qbar"><i style="width:${Math.round(100 * run.pos / run.queue.length)}%"></i></div>`}
    <p class="mute small" style="margin-top:10px">${again ? 'Nochmal, diesmal sitzt es' : d.info.title}</p>
    ${body}
    ${feedback}`;
}

function resultView() {
  const d = drill, r = d.result;
  const need = Math.ceil(r.total * D.PASS);
  const n = G.nextStep(state.progress);
  const wrongList = r.wrong.length ? `
    <div class="card">
      <h2>Das übst du nochmal</h2>
      <ul class="fixlist">${r.wrong.map(it => `<li>${solution(it)}<br><span class="small mute">${it.e}</span></li>`).join('')}</ul>
      <p class="small mute">Diese Sätze kommen später in deine Wiederholung.</p>
    </div>` : '';
  const back = `<button class="btn ghost" data-action="drillQuit">${d.fromRound && state.current ? 'Zurück zur Runde' : isSyn(d.kind) ? 'Zu den Synonymen' : isEsel(d.kind) ? 'Zu den Eselsbrücken' : HOME_KINDS.includes(d.kind) ? 'Zum Start' : 'Zur Karte'}</button>`;

  if (d.kind === 'frei') return `
    <div class="bar"><span></span></div>
    <h1>Training beendet.</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig${r.total ? ` (${Math.round(100 * r.share)} %)` : ''}.</p>
    ${wrongList}
    <button class="btn ghost" data-action="drillAgain">Weiter trainieren</button>
    ${back}`;

  if (isSyn(d.kind)) {
    const wrong = [...new Set(r.wrong.map(it => it.id))].map(id => SYN.flatMap(p => p.worte).find(x => x.id === id));
    const ok = d.kind === 'synfrei' || r.passed;
    return `
    <div class="bar"><span></span></div>
    <h1>${d.kind === 'synfrei' ? 'Gut geübt!' : r.passed ? '10 Wörter gelernt!' : 'Noch nicht ganz.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig.${ok ? '' : ` Du brauchst ${need}. Schau dir die Karten nochmal an.`}</p>
    ${r.xp ? `<div class="card deep"><b class="big lemon">+${r.xp} XP</b><p class="small">Das nächste Paket gibt es morgen.</p></div>` : ''}
    ${wrong.length ? `<div class="card"><h2>Diese sitzen noch nicht</h2><ul class="fixlist">${wrong.map(x => `<li>${x.w}: <b>${x.s}</b><br><span class="small mute">${x.satz}</span></li>`).join('')}</ul>${d.kind === 'syn' && r.passed ? '<p class="small mute">Sie kommen morgen in deine Wiederholung.</p>' : ''}</div>` : ''}
    ${ok ? '' : '<button class="btn" data-action="flashStart">Karten nochmal ansehen</button>'}
    ${d.kind === 'syn' && r.passed ? '' : `<button class="btn ghost" data-action="drillAgain">${d.kind === 'syn' ? 'Test wiederholen' : 'Nochmal üben'}</button>`}
    ${back}`;
  }

  if (isEsel(d.kind)) {
    const wrong = [...new Set(r.wrong.map(it => E.bridgeOf(it.id)))];
    const test = d.kind === 'esel', next = E.nextPack(state.progress.esel);
    return `
    <div class="bar"><span></span></div>
    <h1>${!test ? 'Gut geübt!' : r.passed ? 'Eselsbrücken sitzen!' : 'Noch nicht ganz.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig.${test && !r.passed ? ` Du brauchst ${need}. Schau dir die Karten nochmal an.` : ''}</p>
    ${r.xp ? `<div class="card deep"><b class="big lemon">+${r.xp} XP</b><p class="small">${E.packById(d.wi).titel} geschafft.</p></div>` : ''}
    ${wrong.length ? `<div class="card tipcard"><b class="small">Diese nochmal merken</b><ul class="bridges">${wrong.map(b => `<li>${md(b.merk)}</li>`).join('')}</ul>${test && r.passed ? '<p class="small mute">Sie kommen morgen in deine Wiederholung.</p>' : ''}</div>` : ''}
    ${test && !r.passed ? `<button class="btn" data-esel="${d.wi}">Karten nochmal ansehen</button>` : ''}
    ${test && r.passed && next ? `<button class="btn" data-esel="${next.id}">Nächstes Paket: ${next.titel}</button>` : ''}
    ${test && r.passed ? '' : `<button class="btn ghost" data-action="drillAgain">${test ? 'Test wiederholen' : 'Nochmal üben'}</button>`}
    ${back}`;
  }

  if (d.kind === 'review') {
    const st = C.deckStats(state.cards, today());
    return `
    <div class="bar"><span></span></div>
    <h1>${r.right === r.total ? 'Alles gewusst!' : 'Wiederholung geschafft.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch gewusst.</p>
    <div class="card">
      <h2>Dein Karten-Kasten</h2>
      <div class="boxes">${st.byBox.map((n, i) => `<div><b>${n}</b><span class="small mute">${['morgen', '3 Tage', '7 Tage', '14 Tage', '30 Tage'][i]}</span></div>`).join('')}</div>
      <p class="small mute">Je weiter rechts, desto fester sitzt es. Noch heute fällig: ${st.due}.</p>
    </div>
    ${r.wrong.length ? `<div class="card"><h2>Morgen nochmal</h2><ul class="fixlist">${r.wrong.map(it => `<li>${solution(it)}<br><span class="small mute">${it.e}</span></li>`).join('')}</ul></div>` : ''}
    ${back}`;
  }

  if (d.kind === 'test') return `
    <div class="bar"><span></span></div>
    <h1>Dein Ergebnis</h1>
    <p class="mute">${r.right} von ${r.total} richtig.</p>
    <div class="card">
      ${r.placement.map(p => `
        <div class="presult"><span><b>${p.name}</b><br><span class="small mute">${p.known ? 'Sitzt. Nächste Welt ist offen.' : p.weak.length ? `Üben: ${p.weak.join(', ')}` : ''}</span></span>
          <b class="${p.known ? 'ok' : ''}">${p.right}/${p.total}</b></div>
        <div class="qbar"><i style="width:${Math.round(100 * p.right / p.total)}%"></i></div>`).join('')}
    </div>
    <p class="small mute">Alle Level bleiben spielbar, auch in freigeschalteten Welten. Dein nächster Schritt: <b>${n ? n.title : 'alles geschafft'}</b>.</p>
    ${wrongList}
    ${back}`;

  const passed = r.passed;
  return `
    <div class="bar"><span></span></div>
    <h1>${passed ? (d.kind === 'boss' ? 'Boss besiegt!' : 'Level geschafft!') : 'Noch nicht ganz.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig.${passed ? '' : ` Du brauchst ${need}.`}</p>
    ${r.xp ? `<div class="card deep"><b class="big lemon">+${r.xp} XP</b>${d.kind === 'boss' && n ? `<p class="small">Neue Welt offen: ${n.world}</p>` : ''}</div>` : ''}
    ${passed && !r.newlyPassed ? '<p class="small mute">Schon vorher geschafft, die XP gab es beim ersten Mal.</p>' : ''}
    ${wrongList}
    ${passed && d.kind === 'boss' && BOSS_THEMEN[G.WORLDS[d.wi].id] ? `<div class="card"><h2>Sprech-Teil</h2><p class="small mute">60 Sekunden frei sprechen und dabei die Grammatik dieser Welt nutzen. Kein Muss, aber genau hier wird aus Wissen Können.</p><button class="btn lemon-btn" data-action="bossTalk">Sprech-Teil starten</button></div>` : ''}
    ${passed && n && D.hasContent(n.wi) ? `<button class="btn" data-action="drillNext">Weiter: ${n.title}</button>` : ''}
    <button class="btn ${passed ? 'ghost' : ''}" data-action="drillAgain">${passed ? 'Nochmal spielen' : 'Nochmal versuchen'}</button>
    ${back}`;
}

/* ---------- synonym trainer ---------- */

function synLine() {
  const syn = state.progress.syn, n = Q.learned(syn).length, p = Q.nextPack(syn);
  const count = n ? ` · ${n} gelernt` : '';
  return Q.doneToday(syn, today()) ? `Heute geschafft${count}` : p ? `10 neue Wörter: ${p.titel}${count}` : `Alle ${n} Wörter gelernt`;
}

// Today's step; used on the trainer page and inside a round.
function synCard() {
  const syn = state.progress.syn, p = Q.nextPack(syn), done = Q.doneToday(syn, today()), n = Q.learned(syn).length;
  const practice = n ? `<button class="btn ${done || !p ? '' : 'ghost'}" data-action="synPractice">Gelernte Wörter üben</button>` : '';
  if (done || !p) return `
    <div class="card">
      <h2>${p ? 'Paket für heute geschafft!' : 'Alle Wörter gelernt!'}</h2>
      <p class="small mute">${p ? `Morgen kommt: ${p.titel}.` : 'Sag Claude Bescheid, dann kommt die nächste Ladung.'}</p>
      ${practice}
    </div>`;
  return `
    <div class="card">
      <span class="mute small">Paket ${SYN.indexOf(p) + 1} von ${SYN.length} · 10 Wörter</span>
      <h2>${p.titel}</h2>
      <button class="btn lemon-btn" data-action="flashStart">Karten lernen</button>
      <button class="linkbtn" data-action="synTest">Ich kann sie schon, direkt zum Test ›</button>
      ${practice}
    </div>`;
}

function synonyme() {
  const known = new Set(Q.learned(state.progress.syn).map(x => x.id));
  return `
    <div class="bar"><button class="icon-btn" data-go="${state.current ? 'runde' : 'home'}">${state.current ? '‹ Runde' : '‹ Start'}</button><span class="mute small">${known.size} von ${SYN.length * 10} gelernt</span></div>
    <h1>Synonym-Trainer</h1>
    <p class="mute">Jeden Tag 10 bessere Wörter. Erst Karten, dann der Test.</p>
    ${synCard()}
    <h2 style="margin-top:24px">Wörter nachschlagen</h2>
    <input class="search" id="synSearch" type="search" placeholder="Wort suchen, z.B. wichtig" autocomplete="off" aria-label="Wort suchen">
    <div id="synList">${SYN.map(p => `
      <section class="card syngroup"><span class="mute small">${p.titel}</span>
        ${p.worte.map(x => `<details data-find="${`${x.w} ${x.s}`.toLowerCase()}"><summary>${x.w} <span class="mute">→</span> <b>${x.s}</b>${known.has(x.id) ? ' <span class="ok">✓</span>' : ''}</summary><p class="small">${x.satz}<br><span class="mute">${x.info}</span></p></details>`).join('')}
      </section>`).join('')}</div>
    <p class="small mute" id="synNone" hidden>Das Wort ist noch nicht dabei. Sag Claude Bescheid, dann kommt es dazu.</p>`;
}

function filterSyn(text) {
  const q = text.trim().toLowerCase();
  let any = false;
  for (const sec of document.querySelectorAll('.syngroup')) {
    let hit = false;
    for (const d of sec.querySelectorAll('details')) { d.hidden = !d.dataset.find.includes(q); if (!d.hidden) hit = true; }
    sec.hidden = !hit; any ||= hit;
  }
  document.getElementById('synNone').hidden = any;
}

function startFlash() {
  const pack = Q.nextPack(state.progress.syn);
  if (!pack || Q.doneToday(state.progress.syn, today())) { show('synonyme'); return; }
  flash = { kind: 'syn', total: pack.worte.length, known: 0, fromRound: !!state.current,
    queue: pack.worte.map(x => ({ top: pack.gruppe, front: x.w, label: `statt "${x.w}"`, back: x.s, ex: x.satz, info: x.info })) };
  show('karten');
}

function startEsel(id) {
  const pack = E.packById(id);
  flash = { kind: 'esel', pack: id, total: pack.bruecken.length, known: 0, fromRound: false,
    queue: pack.bruecken.map(b => ({ top: pack.titel, front: b.frage, label: b.klassiker ? 'Klassiker' : 'Eselsbrücke', back: md(b.merk), ex: '', info: '', long: true })) };
  drill = null;
  show('karten');
}

/* ---------- Eselsbrücken trainer ---------- */

function eselLine() {
  const n = E.doneCount(state.progress.esel), p = E.nextPack(state.progress.esel);
  return p ? `Als Nächstes: ${p.titel}${n ? ` · ${n} von ${ESEL.length} geschafft` : ''}` : `Alle ${ESEL.length} Pakete geschafft`;
}

function esel() {
  const st = state.progress.esel, p = E.nextPack(st), n = E.doneCount(st);
  return `
    <div class="bar"><button class="icon-btn" data-go="home">‹ Start</button><span class="mute small">${n} von ${ESEL.length} geschafft</span></div>
    <h1>Eselsbrücken</h1>
    <p class="mute">Erst Karten zum Merken, dann Aufgaben. So bleibt die Regel im Kopf.</p>
    ${p ? `<div class="card"><span class="mute small">Als Nächstes · ${p.bruecken.length} Eselsbrücken</span><h2>${p.titel}</h2><button class="btn lemon-btn" data-esel="${p.id}">Karten lernen</button></div>` : ''}
    ${n ? '<button class="btn ghost" data-action="eselPractice">Gemischt üben</button>' : ''}
    <h2 style="margin-top:24px">Alle Pakete</h2>
    ${ESEL.map(x => `<button class="card cardbtn" data-esel="${x.id}" style="margin:8px 0"><b>${x.titel}</b>${E.isDone(st, x.id) ? ' <span class="ok">✓</span>' : ''}<br><span class="small mute">${x.bruecken.length} Eselsbrücken</span><span class="chev" aria-hidden="true">›</span></button>`).join('')}`;
}

function karten() {
  const f = flash, x = f.queue[0];
  const isE = f.kind === 'esel';
  const back = `<button class="icon-btn" data-action="flashQuit">${f.fromRound && state.current ? '‹ Runde' : isE ? '‹ Eselsbrücken' : '‹ Synonyme'}</button>`;
  if (!x) return `
    <div class="bar">${back}<span></span></div>
    <h1>Alle ${f.total} gesehen!</h1>
    <p class="mute">Jetzt der Test: ${f.total} Fragen und ${f.total} ${isE ? 'Beispiele' : 'Sätze'}, etwa 3 Minuten.</p>
    <button class="btn lemon-btn" data-action="${isE ? 'eselTest' : 'synTest'}">Test starten</button>
    <button class="btn ghost" ${isE ? `data-esel="${f.pack}"` : 'data-action="flashStart"'}>Karten nochmal</button>`;
  return `
    <div class="bar">${back}<span class="mute small">${f.known} von ${f.total} gemerkt</span></div>
    <div class="qbar"><i style="width:${100 * f.known / f.total}%"></i></div>
    <button class="flip${x.long ? ' long' : ''}" id="flip" data-action="flashFlip" aria-label="Karte umdrehen">
      <span class="flipin">
        <span class="face front"><small class="mute">${x.top}</small><b>${x.front}</b><small class="mute">Überleg kurz, dann tippen</small></span>
        <span class="face rear" aria-hidden="true"><small>${x.label}</small>${x.long ? `<span class="hook">${x.back}</span>` : `<b>${x.back}</b><span class="ex">${x.ex}</span><small>${x.info}</small>`}</span>
      </span>
    </button>
    ${isE ? '<button class="linkbtn" data-action="eselTest">Direkt zum Test ›</button>' : ''}
    <div class="row" id="flashBtns" style="visibility:hidden">
      <button class="btn ghost" data-action="flashAgain">Nochmal</button>
      <button class="btn" data-action="flashKnow">Gemerkt</button>
    </div>`;
}

/* ---------- reading check ---------- */

const readingState = () => state.progress.reading || R.emptyReading();
// Long 7-minute texts first; the short ones only once every long text is read.
const nextRead = () => R.nextText(LANG, readingState().done) || R.nextText(TEXTE, readingState().done);

const countWords = secs => secs.reduce((n, a) => n + R.words(a.text).length, 0);
const paragraphs = secs => secs.map(a => a.text.split(/\n\s*\n/).map(p => `<p>${p}</p>`).join('')).join('<hr class="readsep">');

function readCard() {
  const t = nextRead();
  if (!t) return `<div class="placeholder">Alle Texte gelesen. Sag Claude Bescheid, dann kommt die nächste Ladung.</div>`;
  return `
    <div class="card">
      <span class="mute small">${THEMEN[t.thema]} · etwa ${R.READ_MINUTES} Minuten</span>
      <h2>${t.titel}</h2>
      <button class="btn lemon-btn" data-action="readStart">Lese-Check starten</button>
    </div>`;
}

const loudDone = () => (readingState().laut || []).some(r => r.date === today());

function startRead(fromRound) {
  const text = nextRead();
  if (!text) { toast('Alle Texte gelesen.'); return; }
  const wpm = R.tempo(readingState().runs);
  const all = R.sections(text), k = R.pickSections(text, wpm);
  const secs = R.chosen(text, k), qs = secs.flatMap(a => a.fragen);
  lese = { fromRound, text, wpm, k, total: all.length, secs, qs, words: countWords(secs), rest: secs,
           order: qs.map(q => D.shuffle(q.o.map((_, i) => i))), phase: 'intro', startedAt: 0, seconds: 0, answers: qs.map(() => null), result: null };
  // The day only suggests a mode; the picker on the start page can always change it.
  setReadMode(isLoudDay(today()) && !loudDone() ? 'laut' : 'leise');
  show('lesen');
}

const READ_MODES = {
  leise: ['Leise lesen', 'Misst Tempo und Verständnis, etwa 7 Minuten'],
  laut: ['Laut vorlesen', 'Misst 1 Minute laut, danach leise weiter'],
  scroll: ['Auto-Scroll', 'Tempo-Training, 3 Minuten, ohne Messung'],
};

function setReadMode(mode) {
  lese.mode = mode;
  lese.laut = mode === 'laut' ? { length: A.LOUD_SECONDS, part: A.loudPart(lese.secs), frames: [], text: '', srError: null, audioUrl: null, result: null } : null;
}

function lesen() {
  const l = lese, t = l.text;
  const back = `<button class="icon-btn" data-action="readQuit">${l.fromRound && state.current ? '‹ Runde' : '‹ Start'}</button>`;
  const measured = readingState().runs.some(r => R.isReal(r, 'wpm'));

  if (l.phase === 'intro') {
    const sc = l.mode === 'scroll' ? scrollText() : null;
    const tips = {
      laut: `<li><b>Erst 1 Minute laut.</b> Die App hört mit und zählt die richtig gelesenen Wörter. Lies deutlich und ruhig, nicht auf Tempo.</li>
        <li><b>Dann liest du leise weiter,</b> in deinem normalen Tempo.</li>`,
      leise: `<li><b>Lies in deinem normalen Tempo,</b> so dass du alles verstehst. Die Zeit läuft ab "Start".</li>`,
      scroll: `<li><b>Lies laut mit.</b> Der Text läuft etwas schneller als dein Tempo.</li>
        <li><b>Plus und Minus</b> ändern das Tempo. Tipp auf den Text für eine Pause.</li>`,
    };
    return `
    <div class="bar">${back}<span class="mute small">${THEMEN[(sc || t).thema]}</span></div>
    <h1>Lese-Check</h1>
    <div class="opts col" role="group" aria-label="Wie willst du lesen?">
      ${Object.entries(READ_MODES).map(([id, [name, note]]) => `<button class="opt ${l.mode === id ? 'picked' : ''}" data-mode="${id}" aria-pressed="${l.mode === id}">${name}<span class="optnote">${note}</span></button>`).join('')}
    </div>
    ${sc ? `<div class="card"><span class="mute small">${readingState().done.includes(sc.id) ? 'Den Text kennst du schon' : 'Kurztext'} · Start mit ${A.scrollTempo(readingState().laut, R.tempo(readingState().runs))} Wörtern pro Minute</span><h2>${sc.titel}</h2></div>`
    : `<div class="card"><span class="mute small">${l.words} Wörter · ${l.total > 1 ? `${l.k} von ${l.total} Teilen` : 'Kurztext'}</span><h2>${t.titel}</h2>
      <p class="small mute">${measured ? `Passend zu deinem Tempo von ${l.wpm} Wörtern pro Minute sind das etwa ${R.READ_MINUTES} Minuten.` : `Startwert ${l.wpm} Wörter pro Minute. Ab jetzt passt sich die Länge deinem echten Tempo an.`}</p></div>`}
    <div class="card tipcard"><b class="small">So geht's</b>
      <ul class="bridges">${tips[l.mode]}
        ${sc ? '' : `<li><b>Danach kommen ${l.qs.length} Fragen.</b> Gezählt wird Tempo mal Trefferquote. Überfliegen bringt also nichts.</li>
        <li><b>Zum Schluss</b> fasst du den Text in der Sprech-Challenge mündlich zusammen.</li>`}
      </ul></div>
    <button class="btn" data-action="${{ leise: 'readGo', laut: 'loudGo', scroll: 'scrollStart' }[l.mode]}">${{ leise: 'Start', laut: 'Laut vorlesen starten', scroll: 'Auto-Scroll starten' }[l.mode]}</button>`;
  }

  if (l.phase === 'laut') return `
    <div class="loudbar"><button class="icon-btn" data-action="readQuit">Abbrechen</button>
      <b><span id="talkClock">${l.laut.length}</span> s</b><div class="meterbar"><i id="meter"></i></div></div>
    <h1 class="readtitle">${t.titel}</h1>
    <div class="readtext">${paragraphs(l.laut.part)}</div>
    <button class="btn dark sticky" data-action="loudStop">Fertig vorgelesen</button>`;

  if (l.phase === 'lautErg') return loudResultView(l);

  if (l.phase === 'read') return `
    <div class="bar">${back}<span class="tag">Lesen</span></div>
    <h1 class="readtitle">${t.titel}</h1>
    ${l.laut?.result ? '<p class="small mute">Weiter ab dem Satz, bei dem du aufgehört hast.</p>' : ''}
    <div class="readtext">${paragraphs(l.rest)}</div>
    <button class="btn" data-action="readDone">Fertig gelesen</button>`;

  if (l.phase === 'fragen') return `
    <div class="bar"><span></span><span class="tag">${l.qs.length} Fragen</span></div>
    <h1>Was steht im Text?</h1>
    ${l.qs.map((q, qi) => `
      <div class="card">
        <p><b>${qi + 1}. ${q.f}</b></p>
        <div class="opts col">${l.order[qi].map(oi => `<button class="opt ${l.answers[qi] === oi ? 'picked' : ''}" data-ans="${qi}-${oi}">${q.o[oi]}</button>`).join('')}</div>
      </div>`).join('')}
    <button class="btn" data-action="readCheck" ${l.answers.includes(null) ? 'disabled' : ''}>Auswerten</button>`;

  const r = l.result;
  const avg = R.avg7(readingState().runs, today());
  return `
    <div class="bar"><span></span></div>
    <h1>${r.right === r.total ? 'Alles verstanden!' : `${r.right} von ${r.total} richtig.`}</h1>
    <div class="card">
      <div class="statgrid">
        <div><b>${r.eff || '–'}</b><span>echtes Lesetempo (Wörter/Min × Treffer)</span></div>
        <div><b>${r.wpm || '–'}</b><span>Wörter pro Minute${l.laut?.result ? ' (leise)' : ''}</span></div>
        <div><b>${r.right}/${r.total}</b><span>Fragen richtig</span></div>
        <div><b>${avg ?? '–'}</b><span>7-Tage-Schnitt</span></div>
      </div>
      ${l.k < l.total ? `<p class="small mute">Du hast ${l.k} von ${l.total} Teilen gelesen. Je schneller du liest, desto mehr vom Text bekommst du.</p>` : ''}
      ${r.wpm ? '' : '<p class="small mute">Leise war zu wenig Text übrig für eine Messung.</p>'}
      <p class="small mute">${r.skim ? `<b>${r.wpm} Wörter pro Minute ist eher Überfliegen als Lesen.</b> Dieser Durchgang zählt nicht für den Schnitt.` : r.slow ? `<b>Unter ${R.SLOW_WPM} Wörtern pro Minute lief die Uhr wohl in einer Pause weiter.</b> Dieser Durchgang zählt nicht für den Schnitt.` : 'Nur dein eigener Verlauf zählt. Einzelne Tage schwanken, darum der 7-Tage-Schnitt.'}</p>
    </div>
    ${r.wpm && !r.skim && !r.slow ? scaleCard('leise', r.wpm) : ''}
    ${curveCard()}
    ${l.qs.map((q, qi) => l.answers[qi] === q.a ? '' : `<div class="fb bad"><b>${q.f}</b><p>Richtig: ${q.o[q.a]}</p></div>`).join('')}
    <div class="card"><h2>Begriffe aus dem Text</h2>
      <ul class="bridges">${t.begriffe.map(b => `<li><b>${b.wort}:</b> ${b.erkl}</li>`).join('')}</ul></div>
    <div class="card"><b class="small">Quellen</b>
      <ul class="small">${t.quellen.map(q => `<li><a href="${q.url}" target="_blank" rel="noopener">${q.name}</a></li>`).join('')}</ul></div>
    ${l.fromRound && state.current
      ? '<button class="btn lemon-btn" data-action="readToTalk">Weiter: mündlich zusammenfassen</button>'
      : '<button class="btn lemon-btn" data-action="readTalkNow">Jetzt mündlich zusammenfassen</button><button class="btn ghost" data-action="readQuit">Zum Start</button>'}`;
}

function loudResultView(l) {
  const o = l.laut, r = o.result;
  const restWords = countWords(l.rest);
  const go = `<button class="btn" data-action="readGo">${restWords ? 'Leise weiterlesen' : 'Weiter zu den Fragen'}</button>`;
  const audioTag = o.audioUrl ? `<audio controls playsinline src="${o.audioUrl}" style="width:100%;margin:12px 0"></audio>` : '';
  if (!r) return `
    <div class="bar"><span></span><span class="tag">Laut vorlesen</span></div>
    <h1>Keine Messung.</h1>
    <div class="card"><p>Die Spracherkennung hat dich nicht gut genug verstanden${o.srError ? ` (${o.srError})` : ''}. Das liegt nicht an dir, der Durchgang zählt nicht.</p>
      <p class="small mute">Das hilft: ruhiger Raum, Handy näher am Mund, Internet an, App über das Home-Bildschirm-Symbol öffnen.</p></div>
    ${audioTag}
    <button class="btn lemon-btn" data-action="loudGo">Nochmal laut lesen</button>
    ${go}`;
  const wrong = new Set(r.wrong);
  let n = 0;
  const marked = o.part.map(a => a.text.split(/\n\s*\n/).map(p => {
    const out = [];
    for (const w of p.split(/\s+/)) {
      if (R.words(w).length) { if (n >= r.read) break; out.push(wrong.has(n) ? `<span class="hl fix">${w}</span>` : w); n++; }
      else if (n < r.read) out.push(w);
    }
    return out.length ? `<p>${out.join(' ')}</p>` : '';
  }).join('')).join('');
  return `
    <div class="bar"><span></span><span class="tag">Laut vorlesen</span></div>
    <h1>${r.cwpm} richtige Wörter pro Minute</h1>
    <div class="card">
      <div class="statgrid">
        <div><b>${r.correct}/${r.read}</b><span>Wörter richtig</span></div>
        <div><b>${r.stumbles}</b><span>Stocker</span></div>
      </div>
      <p class="small mute">Stocker heute: ${r.gaps} ${r.gaps === 1 ? 'Pause' : 'Pausen'} über 1 Sekunde, ${r.repeats} ${r.repeats === 1 ? 'Wort' : 'Wörter'} doppelt gesagt.</p>
      ${r.counts ? '' : `<p class="small"><b>Unter ${A.MIN_SECONDS} Sekunden, zählt nicht für die Kurve.</b></p>`}
    </div>
    ${scaleCard('laut', r.cwpm)}
    <div class="card"><b class="small">Was die App gehört hat</b>
      <p class="small mute">${wrong.size ? 'Markiert: ausgelassen oder anders gehört. Manchmal verhört sich auch die App, im Zweifel hör dich an.' : 'Alles richtig erkannt.'}</p>
      ${audioTag}
      <div class="small">${marked}</div></div>
    ${go}`;
}

function finishLoud() {
  const l = lese, o = l.laut;
  const r = A.loudResult({ textWords: R.words(o.part.map(a => a.text).join(' ')), heard: o.text, speech: P.analyseFrames(o.frames), seconds: o.seconds, frameMs: P.FRAME_MS });
  if (r.ok) {
    o.result = r;
    l.rest = A.restFrom(l.secs, r.read);
    if (r.counts) {
      const { wrong, ok, counts, ...keep } = r;
      commit({ ...state, progress: { ...state.progress, reading: A.recordLoud(readingState(), { id: l.text.id, date: today(), ...keep, wrong: wrong.length }) } });
    }
  }
  l.words = countWords(l.rest);
  l.phase = 'lautErg';
  render(); window.scrollTo(0, 0);
}

// Your number on the scale: 7-day average, or the last run when the week was empty.
function scaleValue(art) {
  const rd = readingState(), key = art === 'laut' ? 'cwpm' : 'wpm';
  const runs = ((art === 'laut' ? rd.laut : rd.runs) || []).filter(r => R.isReal(r, key));
  return R.avg7(runs, today(), key) ?? runs[runs.length - 1]?.[key] ?? null;
}

function scaleCard(art, wpm = scaleValue(art)) {
  const { ab, max, mittel } = R.SKALA[art];
  const e = wpm ? R.einstufen(art, wpm) : null;
  const pos = v => Math.min(100, v / max * 100);
  return `
    <div class="card">
      <span class="mute small">${art === 'laut' ? 'Laut vorlesen · richtige Wörter pro Minute' : 'Leise lesen · Wörter pro Minute'}</span>
      <h2>${e ? `${wpm}: ${e.name}` : 'Noch keine Messung'}</h2>
      <div class="scale" role="img" aria-label="${e ? `${wpm} Wörter pro Minute, Stufe ${e.name}` : 'Skala ohne Messwert'}">
        ${e ? `<b class="scalepin" style="left:${pos(wpm)}%"></b>` : ''}
        <div class="scalebar">${ab.map((v, i) => `<i class="s${i}" style="flex:${(ab[i + 1] ?? max) - v}"></i>`).join('')}</div>
        <div class="scaleticks">${ab.slice(1).map(v => `<span style="left:${pos(v)}%">${v}</span>`).join('')}</div>
      </div>
      <ul class="legend">${R.STUFEN.map((n, i) => `<li class="${e?.stufe === i ? 'here' : ''}"><span class="dot s${i}"></span>${n}${e?.stufe === i ? ' <span class="tag">du</span>' : ''}<span class="min">${i === 0 ? `unter ${ab[1]}` : i === ab.length - 1 ? `ab ${ab[i]}` : `${ab[i]} bis ${ab[i + 1] - 1}`}</span></li>`).join('')}</ul>
      <p class="small mute">Durchschnitt: etwa ${mittel}.${e?.ziel ? ` <b>Dein nächstes Ziel: ${e.ziel}.</b>` : ''}</p>
    </div>`;
}

function skala() {
  return `
    <div class="bar"><button class="icon-btn" data-go="${state.current ? 'runde' : 'home'}">‹ Zurück</button><span></span></div>
    <h1>Dein Lesetempo</h1>
    <p class="mute">Schnitt deiner letzten 7 Tage.</p>
    ${scaleCard('leise')}
    ${scaleCard('laut')}
    ${curveCard()}
    <div class="card tipcard"><b class="small">So liest du die Skala</b>
      <ul class="bridges">
        <li><b>Verstehen geht vor Tempo.</b> Eine hohe Stufe bringt nur etwas, wenn du auch die meisten Fragen richtig hast.</li>
        <li><b>Laut ist schneller nicht immer besser.</b> Ab etwa 170 bist du schnell genug. Auf der Bühne wirkt ruhiger souveräner.</li>
        <li><b>Verglichen wird mit Muttersprachlern.</b> In einer Zweitsprache liest man langsamer, das ist normal. Wichtig ist, dass deine Kurve steigt.</li>
      </ul></div>
    <div class="card"><b class="small">Woher die Zahlen kommen</b>
      <p class="small">Leise: Auswertung von 190 Studien. Durchschnitt 238 bei Sachtexten, die meisten Erwachsenen liegen zwischen 175 und 300.</p>
      <p class="small">Laut: deutsche Leser von 18 bis 35 Jahren. Durchschnitt 179, untere Normalgrenze 142. Unsere Texte haben längere Wörter, darum liegt die Skala etwa 9 % tiefer.</p>
      <p class="small mute">"Gut" und "Sehr gut" gibt es in den Studien nicht. Diese Grenzen sind aus der Streuung abgeleitet.</p>
      <ul class="small"><li><a href="https://doi.org/10.1016/j.jml.2019.104047" target="_blank" rel="noopener">Brysbaert 2019, Journal of Memory and Language</a></li>
      <li><a href="https://doi.org/10.1167/iovs.11-8284" target="_blank" rel="noopener">Trauzettel-Klosinski und Dietz 2012, IReST</a></li></ul></div>`;
}

// 7-day average as a line. One measure per chart, so silent and aloud are never mixed up.
function curveCard() {
  const rd = readingState();
  const one = (titel, note, pts) => {
    if (!pts.length) return '';
    const last = pts[pts.length - 1];
    if (pts.length < 2) return `<div class="curve"><b>${titel}: ${last.wert}</b><p class="small mute">${note} Die Kurve beginnt mit dem zweiten Tag.</p></div>`;
    const W = 320, H = 130, L = 34, RT = 40, T = 12, B = 22;
    const day = d => Date.parse(d) / 86400000;
    const vals = pts.map(p => p.wert);
    const lo = Math.max(0, Math.floor((Math.min(...vals) - 10) / 20) * 20), hi = Math.ceil((Math.max(...vals) + 10) / 20) * 20;
    const x = p => L + (day(p.date) - day(pts[0].date)) / (day(last.date) - day(pts[0].date)) * (W - L - RT);
    const y = v => T + (hi - v) / (hi - lo) * (H - T - B);
    const dm = d => `${+d.slice(8)}.${+d.slice(5, 7)}.`;
    const diff = last.wert - pts[0].wert;
    return `<div class="curve"><b>${titel}</b>
      <p class="small mute" aria-live="polite">${note} ${diff === 0 ? 'Gleich wie' : `${Math.abs(diff)} ${diff > 0 ? 'mehr' : 'weniger'} als`} am ${dm(pts[0].date)}</p>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titel}: ${pts.map(p => `${dm(p.date)} ${p.wert}`).join(', ')}">
        ${[lo, (lo + hi) / 2, hi].map(v => `<line x1="${L}" x2="${W - RT}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
        <polyline points="${pts.map(p => `${x(p).toFixed(1)},${y(p.wert).toFixed(1)}`).join(' ')}"/>
        <circle class="dotp" cx="${x(last)}" cy="${y(last.wert)}" r="5"/>
        <text class="val" x="${x(last) + 9}" y="${y(last.wert) + 5}">${last.wert}</text>
        <text x="${L}" y="${H - 4}">${dm(pts[0].date)}</text><text x="${W - RT}" y="${H - 4}" text-anchor="end">${dm(last.date)}</text>
        ${pts.map((p, i) => {
          const a = i ? (x(pts[i - 1]) + x(p)) / 2 : 0, b = i < pts.length - 1 ? (x(p) + x(pts[i + 1])) / 2 : W;
          return `<rect x="${a}" y="0" width="${b - a}" height="${H}" fill="transparent" data-pt="${dm(p.date)}: ${p.wert} Wörter pro Minute"/>`;
        }).join('')}
      </svg></div>`;
  };
  const leise = one('Leise', 'Tempo mal Trefferquote.', R.curve(rd.runs, today()));
  const laut = one('Laut', 'Richtig gelesene Wörter pro Minute.', R.curve(rd.laut || [], today(), 'cwpm'));
  return leise || laut ? `<div class="card"><h2>Dein Verlauf</h2><p class="small mute">Schnitt der letzten 7 Tage, Wörter pro Minute. Tipp auf die Kurve für einzelne Tage.</p>${leise}${laut}</div>` : '';
}

/* ---------- teleprompter ---------- */

// Familiar text on purpose: here the tempo is trained, not understanding. New texts stay for the reading check.
function scrollText() {
  const all = [...LANG, ...TEXTE], rd = readingState();
  return R.readToday(rd, all, today()) || all.find(t => t.id === rd.done[rd.done.length - 1]) || TEXTE[0];
}

function scrollCard() {
  const t = scrollText();
  return `
    <div class="card">
      <span class="mute small">${readingState().done.includes(t.id) ? 'Den Text kennst du schon' : 'Kurztext'} · Start mit ${A.scrollTempo(readingState().laut, R.tempo(readingState().runs))} Wörtern pro Minute</span>
      <h2>${t.titel}</h2>
      <button class="btn lemon-btn" data-action="scrollStart">Text starten</button>
    </div>`;
}

function tempo() {
  const s = scroller;
  if (s.phase === 'ende') return `
    <div class="bar"><span></span><span class="tag">Auto-Scroll</span></div>
    <h1>Gut mitgelesen!</h1>
    <p class="mute">${Math.round(s.pos)} Wörter, am Ende mit Tempo ${s.wpm}.</p>
    <div class="card tipcard"><p class="small">Das ist Training, hier wird nichts gemessen. Bist du gut mitgekommen, stell beim nächsten Mal mit "+" etwas schneller.</p></div>
    <button class="btn" data-action="scrollNext">${s.toCheck ? 'Zurück zum Lese-Check' : 'Weiter'}</button>
    <button class="btn ghost" data-action="scrollStart">Nochmal</button>`;
  return `
    <div class="prompter" data-action="scrollPause">
      <div class="prompttext" id="promptText">${paragraphs(R.sections(s.text))}</div>
      <div class="promptline"></div>
      <div class="promptcount" id="promptCount"></div>
    </div>
    <div class="promptbar">
      <button class="icon-btn" data-action="scrollEnd">Fertig</button>
      <button class="stepbtn" data-action="scrollSlower" aria-label="Langsamer">−</button>
      <b><span id="promptWpm">${s.wpm}</span><small>Wörter/Min</small></b>
      <button class="stepbtn" data-action="scrollFaster" aria-label="Schneller">+</button>
      <button class="icon-btn" data-action="scrollPause" id="promptPause">Pause</button>
    </div>`;
}

function startScroll() {
  const text = scrollText(), b = state.current?.blocks[state.current.index];
  // Started from the reading check: go back there, so a measured reading can follow.
  const toCheck = screen === 'lesen' || (screen === 'tempo' && scroller?.toCheck);
  const left = b?.id === 'autoscroll' ? b.minutes * 60 - (Date.now() - state.current.blockStartedAt) / 1000 : 180;
  stopScroll();
  scroller = { text, toCheck, wpm: A.scrollTempo(readingState().laut, R.tempo(readingState().runs)), total: countWords(R.sections(text)),
               seconds: Math.max(60, left), used: 0, pos: 0, wait: 3, paused: false, phase: 'lauf', raf: 0, last: 0 };
  show('tempo');
  keepAwake(true);
  scroller.raf = requestAnimationFrame(scrollFrame);
}

function scrollFrame(now) {
  const s = scroller;
  if (!s || s.phase !== 'lauf') return;
  // After the app was in the background the gap is ignored instead of jumping ahead.
  const dt = s.last ? Math.min(0.1, (now - s.last) / 1000) : 0;
  s.last = now;
  const el = document.getElementById('promptText'), count = document.getElementById('promptCount');
  if (!s.paused) {
    if (s.wait > 0) s.wait -= dt;
    else { s.used += dt; s.pos = Math.min(s.total, s.pos + s.wpm / 60 * dt); }
  }
  if (count) count.textContent = s.paused ? 'Pause' : s.wait > 0 ? Math.ceil(s.wait) : '';
  // pos counts words, so the same tempo feels the same at every text size.
  if (el) el.style.transform = `translate3d(0, ${-(s.pos / s.total) * el.offsetHeight}px, 0)`;
  if (s.used >= s.seconds || s.pos >= s.total) { endScroll(); return; }
  s.raf = requestAnimationFrame(scrollFrame);
}

function stopScroll() { if (scroller) cancelAnimationFrame(scroller.raf); }
function endScroll() { stopScroll(); scroller.phase = 'ende'; render(); window.scrollTo(0, 0); }
function setScrollTempo(by) {
  scroller.wpm = A.clampScroll(scroller.wpm + by);
  const el = document.getElementById('promptWpm');
  el.textContent = scroller.wpm;
  el.animate([{ background: '#FFE45C', transform: 'scale(1.35)' }, { background: 'transparent', transform: 'none' }], 450);
}

function finishRead() {
  const l = lese;
  const right = l.qs.filter((q, i) => l.answers[i] === q.a).length;
  // Under 100 words left after reading aloud: too short to measure a tempo.
  const res = l.words < 100 ? { ...R.result(0, 0, right, l.qs.length), words: l.words } : R.result(l.words, l.seconds, right, l.qs.length);
  const run = { id: l.text.id, thema: l.text.thema, date: today(), teile: l.k, ...res };
  commit({ ...state, progress: { ...state.progress, reading: R.recordRead(state.progress.reading, run) } });
  l.result = res; l.phase = 'result';
  render(); window.scrollTo(0, 0);
  autoSync();
}

/* ---------- speaking challenge ---------- */

// Recording side effects live here; the measuring is in speak.js.
let starting = false;
let audio = null; // { stream, ctx, analyser, timer, mr, chunks, rec, recWanted, restarts, finalText, lastInterim }

const sitName = sit => SITUATIONS[sit] || 'Zusammenfassung';

// After a reading check today, the speaking challenge summarizes that text.
function todayTalkTopic() {
  const read = R.readToday(state.progress.reading, [...LANG, ...TEXTE], today());
  return read
    ? { id: `sum-${read.id}`, sit: 'lesen', text: `Fasse den Text "${read.titel}" mit eigenen Worten zusammen.`,
        tip: 'Worum geht es? Die zwei wichtigsten Punkte. Zum Schluss: Was denkst du darüber?' }
    : speakTopic(dayIndex(today()));
}

function talkCard() {
  const t = todayTalkTopic();
  return `
    <div class="card">
      <span class="mute small">Heutiges Thema · ${sitName(t.sit)}</span>
      <h2>${t.text}</h2>
      <button class="btn lemon-btn" data-action="talkStart">Sprech-Challenge starten</button>
    </div>`;
}

function startTalk(fromRound, bossTopic = null, length = null) {
  const sp = state.progress.speak || P.emptySpeak();
  talk = {
    fromRound, boss: !!bossTopic, skip: 0,
    topic: bossTopic || todayTalkTopic(),
    length: length || sp.unlocked || P.LENGTHS[0],
    phase: 'intro', ahm: 0, text: '', frames: [], srError: null, audioUrl: null, result: null,
  };
  show('sprechen');
}

// o gets frames, text, srError, audioUrl and seconds; o.length is the time limit.
async function startAudio(o, { screen: where, onStart, onReady }) {
  if (audio || starting) return;
  starting = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    // Left the screen while iOS was asking for the microphone.
    if (screen !== where) { stream.getTracks().forEach(t => t.stop()); return; }
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const analyser = ctx.createAnalyser(); analyser.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(analyser);
    const buf = new Float32Array(analyser.fftSize);
    const mr = new MediaRecorder(stream);
    audio = { o, where, onReady, stream, ctx, analyser, mr, chunks: [], rec: null, recWanted: true, restarts: 0, finalText: '', lastInterim: '' };
    o.frames = []; o.startedAt = Date.now(); onStart();
    const a = audio;
    mr.ondataavailable = e => a.chunks.push(e.data);
    mr.start();
    render(); window.scrollTo(0, 0);
    audio.timer = setInterval(() => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0; for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length);
      o.frames.push(rms);
      const left = o.length - (Date.now() - o.startedAt) / 1000;
      const clock = document.getElementById('talkClock');
      if (clock) clock.textContent = Math.max(0, Math.ceil(left));
      const meter = document.getElementById('meter');
      if (meter) meter.style.width = Math.min(100, rms * 600) + '%';
      if (left <= 0) stopAudio(false);
    }, P.FRAME_MS);
    startRecognition(a);
  } catch (err) {
    toast('Kein Mikrofon: ' + (err.message || err.name));
  } finally { starting = false; }
}

// Live transcript for word fillers and tempo. Whether iOS allows it next to the recording is
// exactly what this tests: if it fails, the recording still runs and the result says so.
function startRecognition(a) {
  const o = a.o;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { o.srError = 'nicht verfügbar'; return; }
  const once = () => {
    const rec = new SR();
    rec.lang = 'de-DE'; rec.continuous = true; rec.interimResults = true;
    rec.onresult = e => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) { a.finalText += e.results[i][0].transcript + ' '; a.lastInterim = ''; }
        else interim += e.results[i][0].transcript;
      }
      if (interim) a.lastInterim = interim;
      const live = document.getElementById('live');
      if (live) live.textContent = (a.finalText + a.lastInterim).split(' ').slice(-14).join(' ');
    };
    rec.onerror = e => { if (e.error !== 'no-speech' && e.error !== 'aborted') o.srError = e.error; };
    // iOS ends sessions on its own: keep the text and restart while recording.
    rec.onend = () => {
      if (audio !== a) return;
      if (a.lastInterim) { a.finalText += a.lastInterim + ' '; a.lastInterim = ''; }
      if (a.recWanted && a.restarts < 20 && !o.srError) { a.restarts++; try { once(); } catch (_) {} }
    };
    a.rec = rec;
    rec.start();
  };
  try { once(); } catch (err) { o.srError = err.message; }
}

function stopAudio(discard) {
  if (!audio) return;
  const a = audio, o = a.o;
  if (a.stopping && !discard) return;
  a.stopping = true;
  clearInterval(a.timer);
  a.recWanted = false;
  try { a.rec && a.rec.stop(); } catch (_) {}
  if (discard) {
    try { a.mr.state !== 'inactive' && a.mr.stop(); } catch (_) {}
    a.stream.getTracks().forEach(t => t.stop()); a.ctx.close().catch(() => {});
    audio = null;
    return;
  }
  o.seconds = (Date.now() - o.startedAt) / 1000;
  a.mr.onstop = () => {
    a.stream.getTracks().forEach(t => t.stop()); a.ctx.close().catch(() => {});
    o.audioUrl = URL.createObjectURL(new Blob(a.chunks, { type: a.mr.mimeType || 'audio/mp4' }));
    // The recognizer may deliver its last words a moment after stop.
    setTimeout(() => {
      o.text = (a.finalText + a.lastInterim).trim();
      if (audio !== a) return; // left the screen in the meantime
      audio = null;
      a.onReady();
    }, 600);
  };
  a.mr.stop();
}

function finishTalk() {
  const sum = P.summarize({ seconds: talk.seconds, frames: talk.frames, text: talk.text, ahm: talk.ahm });
  const run = { ...sum, date: today(), length: talk.length, topic: talk.topic.id || 'boss', sr: talk.srError || (sum.transcript ? 'ok' : 'leer') };
  const r = P.recordRun(state.progress.speak, run);
  commit({ ...state, progress: { ...state.progress, speak: r.speak } });
  talk.result = { ...run, newBest: r.newBest, unlockedNow: r.unlockedNow };
  talk.phase = 'result';
  render(); window.scrollTo(0, 0);
  autoSync();
}

function sprechen() {
  const t = talk;
  const back = `<button class="icon-btn" data-action="talkQuit">${t.fromRound && state.current ? '‹ Runde' : '‹ Start'}</button>`;
  const sp = state.progress.speak || P.emptySpeak();

  if (t.phase === 'intro') return `
    <div class="bar">${back}<span class="mute small">${t.boss ? 'Boss: Sprech-Teil' : sitName(t.topic.sit)}</span></div>
    <h1>Sprech-Challenge</h1>
    <div class="card"><h2>${t.topic.text}</h2><p class="small mute">Aufbau: ${t.topic.tip}</p>
      ${t.boss ? '' : '<button class="linkbtn" data-action="talkOther">Anderes Thema</button>'}</div>
    <div class="times" role="group" aria-label="Länge wählen">
      ${P.LENGTHS.map(l => {
        const open = P.availableLengths(sp).includes(l) || t.boss;
        return `<button class="time" ${open ? `data-len="${l}"` : 'disabled'} aria-pressed="${l === t.length}">${open ? l : '🔒'}<small>Sek</small></button>`;
      }).join('')}
    </div>
    <div class="card tipcard"><b class="small">So geht's</b>
      <ul class="bridges">
        <li><b>Sprechen:</b> Die App nimmt auf und misst Pausen und Tempo.</li>
        <li><b>Anhören:</b> Du tippst bei jedem "äh" oder "ähm".</li>
        <li><b>Ziel:</b> Lieber eine kurze Pause als ein ähm. Eine Pause wirkt souverän.</li>
      </ul></div>
    <button class="btn" data-action="talkRec">Aufnahme starten</button>
    <p class="small mute" style="text-align:center">Nächste Länge frei ab höchstens ${P.UNLOCK_FPM} Füllwörtern pro Minute.</p>`;

  if (t.phase === 'rec') return `
    <div class="bar">${back}<span class="tag">Aufnahme</span></div>
    <p class="mute small">${t.topic.text}</p>
    <div class="talkclock"><b id="talkClock">${t.length}</b><small>Sekunden</small></div>
    <div class="meterbar"><i id="meter"></i></div>
    <p class="live" id="live">${t.srError ? '' : 'Mitschrift startet, sobald du sprichst...'}</p>
    <button class="btn dark" data-action="talkStop">Fertig</button>`;

  if (t.phase === 'listen') return `
    <div class="bar">${back}<span class="tag">Schritt 2: Anhören</span></div>
    <h1>Hör dich an</h1>
    <p class="mute">Tipp bei jedem "äh" oder "ähm" auf den großen Knopf. Das trainiert dein Ohr.</p>
    <audio controls playsinline src="${t.audioUrl}" style="width:100%;margin:12px 0"></audio>
    <button class="ahmbtn" data-action="ahm">ähm <b id="ahmCount">${t.ahm}</b></button>
    <div class="row" style="margin-top:12px">
      <button class="btn ghost" data-action="ahmUndo">−1</button>
      <button class="btn" data-action="talkDone">Auswerten</button>
    </div>`;

  const r = t.result;
  const fill = Object.entries(r.fillers).map(([w, n]) => `${w} ${n}×`).join(', ');
  const best = sp.best[r.length];
  return `
    <div class="bar"><span></span></div>
    <h1>${r.fpm <= P.UNLOCK_FPM ? 'Souverän!' : 'Gut gemacht.'}</h1>
    <p class="mute">${r.seconds} Sekunden gesprochen.</p>
    ${r.unlockedNow ? `<div class="card deep"><b class="lemon">Neue Stufe frei: ${r.unlockedNow} Sekunden</b></div>` : ''}
    ${r.newBest ? '<div class="card deep"><b class="lemon">Neuer Bestwert!</b></div>' : ''}
    <div class="card">
      <div class="statgrid">
        <div><b>${r.fpm}</b><span>Füllwörter pro Minute</span></div>
        <div><b>${r.ahm}</b><span>ähm (getippt)</span></div>
        <div><b>${r.pauses}</b><span>Pausen über 0,7 s</span></div>
        <div><b>${r.longPauses}</b><span>Pausen über 1,5 s</span></div>
        <div><b>${r.wpm || '?'}</b><span>Wörter pro Minute</span></div>
        <div><b>${r.speakShare} %</b><span>Sprechanteil</span></div>
      </div>
      ${fill ? `<p class="small">Füllwörter erkannt: <b>${fill}</b></p>` : r.transcript ? '<p class="small">Keine Wort-Füllwörter erkannt.</p>' : ''}
      ${best ? `<p class="small mute">Bestwert bei ${r.length} s: ${best.fpm} pro Minute.</p>` : ''}
    </div>
    ${r.transcript ? `<div class="card"><b class="small">Mitschrift</b><p class="small">${t.text}</p></div>`
      : `<div class="card"><p class="small mute">Keine Mitschrift (${r.sr}). Wörter und Wort-Füllwörter fehlen deshalb. Pausen und ähm sind trotzdem gemessen. Läuft die App über das Home-Bildschirm-Symbol?</p></div>`}
    <p class="small mute">Pausen sind gut, solange sie bewusst sind. Viele Pausen über 1,5 s heißen meist: Satz nicht zu Ende gedacht.</p>
    <button class="btn ghost" data-action="talkAgain">Nochmal</button>
    <button class="btn" data-action="talkQuit">${t.fromRound && state.current ? 'Zurück zur Runde' : 'Zum Start'}</button>`;
}
/* ---------- explanations ---------- */

// Item ids look like "w2-3-7": world, level, number.
function itemTopic(it) {
  if (!it.id) return null;
  if (it.id.startsWith('esel-')) return E.topicOf(it.id);
  const [wid, lv] = it.id.split('-');
  return LEVEL_TOPIC[wid] ? LEVEL_TOPIC[wid][+lv - 1] : null;
}

function topicFor(wi, li) {
  const w = G.WORLDS[wi];
  return w && LEVEL_TOPIC[w.id] ? LEVEL_TOPIC[w.id][li] : null;
}

const SPELLING = { id: 'rs', name: 'Rechtschreibung und saubere Sprache' };

function wissen() {
  const groups = [...G.WORLDS, SPELLING].filter(w => TOPICS.some(t => t.world === w.id));
  return `
    <div class="bar"><button class="icon-btn" data-go="home">‹ Zurück</button><span></span></div>
    <h1>Erklärungen</h1>
    <p class="mute">Wie Deutsch funktioniert, einfach erklärt. Mit Eselsbrücken, die du dir merken kannst.</p>
    <button class="btn lemon-btn" data-go="esel">Eselsbrücken üben</button>
    ${groups.map(w => `
      <h2 style="margin-top:22px">${w.name}</h2>
      ${TOPICS.filter(t => t.world === w.id).map(t => `
        <button class="card cardbtn" data-topic="${t.id}" style="margin:8px 0">
          <b>${t.title}</b><br><span class="small mute">${t.short}</span><span class="chev" aria-hidden="true">›</span>
        </button>`).join('')}`).join('')}`;
}

function thema() {
  const t = TOPICS.find(x => x.id === topicId);
  const backLabel = { ueben: '‹ Übung', wissen: '‹ Erklärungen' }[topicBack] || '‹ Zurück';
  return `
    <div class="bar"><button class="icon-btn" data-action="topicBack">${backLabel}</button><span class="mute small">${[...G.WORLDS, SPELLING].find(w => w.id === t.world).name}</span></div>
    <h1>${t.title}</h1>
    <div class="card explain">${t.what}</div>
    <div class="card tipcard"><b class="small">Eselsbrücken</b>
      <ul class="bridges">${t.bridges.map(b => `<li>${b}</li>`).join('')}</ul>
      ${topicBack === 'ueben' ? '' : E.packsFor(t.id).map(p => `<button class="btn" data-esel="${p.id}">Üben: ${p.titel}</button>`).join('')}</div>
    <div class="card"><b class="small">Beispiele</b>
      <ul class="bridges">${t.examples.map(x => `<li>${x}</li>`).join('')}</ul></div>
    ${t.traps ? `<div class="card"><b class="small">Achtung, Falle</b><p>${t.traps}</p></div>` : ''}
    ${t.src ? `<p class="small mute">Quellen: ${t.src.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join(' · ')}</p>` : ''}
    <button class="btn ghost" data-action="topicBack">${backLabel.replace('‹ ', 'Zurück: ')}</button>`;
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
  if (!D.hasContent(+wi)) { toast(`Übungen für ${w.name} kommen in Task 10.`); return; }
  if (li === 'boss') {
    if (G.bossState(state.progress, +wi) === 'locked') { toast('Erst alle Level dieser Welt schaffen.'); return; }
    startDrill('boss', +wi, null, false);
    return;
  }
  if (G.levelState(state.progress, +wi, +li) === 'locked') { toast('Gesperrt: erst das Level davor schaffen.'); return; }
  startDrill('level', +wi, +li, false);
}

const actions = {
  placement() { startDrill('test', null, null, false); },
  talkStart() { startTalk(!!state.current); },
  bossTalk() { const wid = G.WORLDS[drill.wi].id; startTalk(drill.fromRound && !!state.current, BOSS_THEMEN[wid], 60); },
  talkOther() { talk.skip++; talk.topic = speakTopic(dayIndex(today()), talk.skip); render(); },
  talkRec() { startAudio(talk, { screen: 'sprechen', onStart: () => { talk.phase = 'rec'; }, onReady: () => { talk.phase = 'listen'; render(); } }); },
  talkStop() { stopAudio(false); },
  ahm(n = 1) { talk.ahm = Math.max(0, talk.ahm + n); const el = document.getElementById('ahmCount'); if (el) el.textContent = talk.ahm; },
  ahmUndo() { actions.ahm(-1); },
  talkDone() { finishTalk(); },
  talkAgain() { startTalk(talk.fromRound, talk.boss ? talk.topic : null, talk.length); },
  readStart() { startRead(!!state.current); },
  readGo() { if (!lese.words) { lese.phase = 'fragen'; render(); window.scrollTo(0, 0); return; } lese.phase = 'read'; lese.startedAt = Date.now(); keepAwake(true); render(); window.scrollTo(0, 0); },
  loudGo() { keepAwake(true); const o = lese.laut; Object.assign(o, { frames: [], text: '', srError: null, result: null }); startAudio(o, { screen: 'lesen', onStart: () => { lese.phase = 'laut'; }, onReady: finishLoud }); },
  loudStop() { stopAudio(false); },
  skala() { show('skala'); },
  flashStart() { drill = null; startFlash(); },
  flashFlip() {
    const on = document.getElementById('flip').classList.toggle('on');
    document.querySelector('.front').setAttribute('aria-hidden', on);
    document.querySelector('.rear').setAttribute('aria-hidden', !on);
    document.getElementById('flashBtns').style.visibility = 'visible';
  },
  flashKnow() { flash.queue.shift(); flash.known++; render(); },
  flashAgain() { flash.queue.push(flash.queue.shift()); render(); },
  flashQuit() { const back = flash.fromRound && state.current ? 'runde' : flash.kind === 'esel' ? 'esel' : 'synonyme'; flash = null; show(back); },
  synTest() { const p = Q.nextPack(state.progress.syn); if (p) startDrill('syn', p.id, null, !!state.current); },
  eselTest() { startDrill('esel', flash.pack, null, false); },
  eselPractice() { startDrill('eselfrei', null, null, false); },
  synPractice() { startDrill('synfrei', null, null, !!state.current); },
  scrollStart() { startScroll(); },
  scrollPause() { scroller.paused = !scroller.paused; document.getElementById('promptPause').textContent = scroller.paused ? 'Weiter' : 'Pause'; },
  scrollSlower() { setScrollTempo(-A.SCROLL_STEP); },
  scrollFaster() { setScrollTempo(A.SCROLL_STEP); },
  scrollEnd() { endScroll(); },
  scrollNext() {
    if (scroller.toCheck && lese) { setReadMode(isLoudDay(today()) && !loudDone() ? 'laut' : 'leise'); show('lesen'); return; }
    const inBlock = state.current?.blocks[state.current.index]?.id === 'autoscroll';
    show(state.current ? 'runde' : 'home');
    if (inBlock) actions.done();
  },
  readDone() { lese.seconds = (Date.now() - lese.startedAt) / 1000; lese.phase = 'fragen'; render(); window.scrollTo(0, 0); },
  readCheck() { if (!lese.answers.includes(null)) finishRead(); },
  readToTalk() {
    lese = null;
    // Close the reading block; the next block is the speaking challenge with the summary topic.
    if (state.current?.blocks[state.current.index]?.id === 'lesen') { show('runde'); actions.done(); }
    else show(state.current ? 'runde' : 'home');
  },
  readTalkNow() { lese = null; startTalk(false); },
  readQuit() {
    if (['read', 'laut', 'lautErg'].includes(lese?.phase) && !confirm('Lesen abbrechen? Der Text kommt später wieder.')) return;
    const back = lese?.fromRound && state.current ? 'runde' : 'home';
    lese = null; show(back);
  },
  talkQuit() {
    if (talk.phase === 'rec' && !confirm('Aufnahme abbrechen?')) return;
    const back = talk.fromRound && state.current ? 'runde' : 'home';
    show(back); talk = null;
  },
  topicBack() { show(topicBack === 'ueben' && !drill ? 'home' : topicBack); },
  playReview() { startDrill('review', null, null, !!state.current); },
  playNext() {
    const n = G.nextStep(state.progress);
    if (n) startDrill(n.type, n.wi, n.li ?? null, true);
  },
  drillGo() { drill.view = 'q'; prepItem(); render(); window.scrollTo(0, 0); },
  check() {
    const it = D.currentItem(drill.run);
    settle(D.isCorrectOrder(it, drill.prep.picked.map(i => it.w[i])));
  },
  next() { nextItem(); },
  drillAgain() { startDrill(drill.kind, drill.wi, drill.li, drill.fromRound); },
  drillNext() {
    const n = G.nextStep(state.progress);
    if (n && D.hasContent(n.wi)) startDrill(n.type, n.wi, n.li ?? null, drill.fromRound);
  },
  freiStop() {
    clearTimeout(autoNext);
    // Only answered items count; the open question is dropped.
    const run = drill.run;
    const answered = Object.keys(run.first).map(Number);
    drill.run = { ...run, items: answered.map(i => run.items[i]), first: Object.fromEntries(answered.map((i, k) => [k, run.first[i]])) };
    finishDrill();
  },
  freeGrammar() { startDrill('frei', null, null, false); },
  drillQuit() {
    if (drill.kind === 'frei' && drill.view === 'q') return actions.freiStop();
    if (drill.view === 'q' && !confirm('Aufhören? Dieser Durchgang wird nicht gewertet.')) return;
    leaveDrill();
  },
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
  async pushOn() {
    try {
      // Must be the first await: iOS only asks inside the tap.
      const perm = await Notification.requestPermission();
      if (perm !== 'granted') { toast('Mitteilungen wurden nicht erlaubt.'); render(); return; }
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription()
        || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64uBytes(VAPID_PUBLIC) });
      const r = await sendPush(sub);
      if (!r.ok) { toast(r.error); return; }
      sync = { ...sync, pushAt: Date.now() }; Y.saveSync(sync);
      render(); toast('Erinnerungen sind an');
    } catch (err) { toast('Mitteilungen gingen nicht: ' + err.message); }
  },
  async pushTest() {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('Zeit für Deutsch', { body: 'So sieht deine Erinnerung aus.', icon: 'icons/icon-192.png', data: { url: './' } });
  },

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
  if (e.target.dataset.pt) { toast(e.target.dataset.pt); return; }
  const el = e.target.closest('[data-go],[data-action],[data-min],[data-level],[data-pick],[data-chip],[data-unpick],[data-topic],[data-esel],[data-len],[data-ans],[data-mode]');
  if (!el) return;
  if (el.dataset.go) show(el.dataset.go);
  else if (el.dataset.level) levelTap(el.dataset.level);
  else if (el.dataset.esel) startEsel(el.dataset.esel);
  else if (el.dataset.topic) { if (screen !== 'thema') topicBack = screen; topicId = el.dataset.topic; show('thema'); }
  else if (el.dataset.pick) pickOption(+el.dataset.pick);
  else if (el.dataset.chip) { drill.prep.picked.push(+el.dataset.chip); render(); }
  else if (el.dataset.unpick) { drill.prep.picked.splice(+el.dataset.unpick, 1); render(); }
  else if (el.dataset.min) { pickedMinutes = Number(el.dataset.min); render(); }
  else if (el.dataset.mode) { setReadMode(el.dataset.mode); render(); }
  else if (el.dataset.len) { talk.length = Number(el.dataset.len); render(); }
  else if (el.dataset.ans) { const [q, o] = el.dataset.ans.split('-').map(Number); lese.answers[q] = o; render(); }
  else actions[el.dataset.action]?.();
});

$app.addEventListener('input', e => { if (e.target.id === 'synSearch') filterSyn(e.target.value); });

$app.addEventListener('change', async e => {
  if (e.target.dataset.zeit) {
    const v = e.target.value === '' ? null : Number(e.target.value);
    sync = { ...sync, pushZeiten: { ...pushZeiten(), [e.target.dataset.zeit]: v } }; Y.saveSync(sync);
    try {
      const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
      if (!sub) { toast('Bitte zuerst Mitteilungen neu verbinden.'); return; }
      const r = await sendPush(sub);
      const z = pushZeiten();
      toast(r.ok ? `Gespeichert: morgens ${z.morgen === null ? 'aus' : z.morgen + ' Uhr'}, abends ${z.abend === null ? 'aus' : z.abend + ' Uhr'}` : r.error);
    } catch (err) { toast(err.message); }
    return;
  }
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
// Mistakes made before Task 5 (or on another device) become cards.
{ const cards = C.syncFromMistakes(state.cards, state.progress.mistakes, today()); if (cards !== state.cards) commit({ ...state, cards }); }

render();
autoSync(); // catch up on rounds that could not be sent last time
window.addEventListener('online', () => autoSync());

// iOS can renew a push subscription. If the address changed, send the new one, otherwise the
// reminder job would write to a dead address.
(async () => {
  if (!sync.pushAt || !sync.token || !pushReady() || Notification.permission !== 'granted') return;
  try {
    const sub = await (await navigator.serviceWorker.ready).pushManager.getSubscription();
    if (!sub) { sync = { ...sync, pushAt: null }; Y.saveSync(sync); return; }
    if (sub.endpoint !== sync.pushEndpoint) await sendPush(sub);
  } catch (_) {}
})();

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
  // Time in another app or with the screen locked is not reading time.
  if (screen === 'lesen' && lese?.phase === 'read') {
    if (document.visibilityState === 'hidden') lese.awayAt = Date.now();
    else if (lese.awayAt) { lese.startedAt += Date.now() - lese.awayAt; lese.awayAt = 0; }
  }
  // iOS drops the wake lock when the app goes to the background; ask again on return.
  if (document.visibilityState === 'visible' && (state.current || screen === 'tempo' || screen === 'lesen')) keepAwake(true);
  if (document.visibilityState === 'visible') autoSync();
});
