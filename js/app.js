import { TIME_OPTIONS, BLOCKS, buildRound, localDate, dayIndex, isLoudDay } from './session.js';
import * as S from './store.js';
import * as G from './game.js';
import { VERSION } from './version.js';
import * as U from './update.js';
import * as Y from './sync.js';
import * as O from './konto.js';
import * as F from './freunde.js';
import * as GR from './grammatik.js';
import * as D from './drill.js';
import * as C from './cards.js';
import { TOPICS, LEVEL_TOPIC } from './content/wissen.js';
import * as P from './speak.js';
import { SITUATIONS, BOSS_THEMEN, topicFor as speakTopic } from './content/themen.js';
import { FORMATE, schritte } from './content/formate.js';
import { LESEFRAGEN } from './content/lesefragen.js';
import { ic } from './icons.js';
import { axis, turns, dropAt, fromEdge } from './swipe.js';
import { walk, previous } from './trail.js';
import * as T from './practice.js';
import * as R from './reading.js';
import * as A from './aloud.js';
import * as Q from './syn.js';
import { SYN } from './content/synonyme.js';
import * as E from './esel.js';
import { ESEL } from './content/esel.js';
import * as K from './artikel.js';
import { ARTIKEL } from './content/artikel.js';
import { TEXTE, THEMEN, LANG } from './content/texte.js';

const $app = document.getElementById('app');
let state = S.load();
D.setOwnItems(() => GR.ownItems(state.progress.grammatik));
let screen = 'home';
let pickedMinutes = state.settings.lastMinutes || 15;
let tick = null;
let wakeLock = null;
let updateReady = false;   // a new version is installed and waits for a quiet moment
let persisted = null; // answer of navigator.storage.persist(), shown in settings
let sync = Y.loadSync();
let syncing = false;
let konto = O.loadKonto();
if (!konto.device) { konto = { ...konto, device: crypto.randomUUID() }; O.saveKonto(konto); }
const box = { get: () => konto, set: k => { konto = k; O.saveKonto(k); } };
let kontoBusy = false, kontoTimer = null, kontoMsg = '';
let neuMail = '';      // an address without an account: ask for the invitation
let einladung = null, freundMsg = '', freundId = '', freundeAt = 0;
const APP_URL = location.origin + location.pathname;
let wahl = null;       // two different learning states, the user has to pick one
let topicId = null;    // open explanation topic
let lese = null;       // the reading check in progress
let scroller = null;   // the teleprompter in progress
let flash = null;      // the synonym flashcards in progress
let talk = null;       // the speaking challenge in progress
let drill = null;      // the level, boss or test being played (kept in its own storage key, see saveDrill)
let root = 'home';     // the tab that lists and exercises go back to
let justOpened = false; // a level was passed: the map shows the next one opening
let autoNext = null;   // timer that moves on after a right answer

const TABS = [['home', 'home', 'Heute'], ['alle', 'target', 'Üben'], ['sprechen', 'mic', 'Sprechen'], ['fortschritt', 'chart', 'Stand']];
const ROOT = { home: 1, alle: 1, fortschritt: 1 };
// How the way back is called: on the button at the top, and on the button at the end of a screen.
const NAMES = {
  home: ['Start', 'Zum Start'], alle: ['Üben', 'Zurück zu Üben'], fortschritt: ['Stand', 'Zurück zum Stand'], runde: ['Runde', 'Zurück zur Runde'],
  einstellungen: ['Einstellungen', 'Zu den Einstellungen'], konto: ['Konto', 'Zum Konto'], freunde: ['Freunde', 'Zu den Freunden'],
  schwach: ['Schwachstellen', 'Zu den Schwachstellen'], grammatik: ['Fehler', 'Zu deinen Fehlern'], karte: ['Karte', 'Zur Karte'], synonyme: ['Synonyme', 'Zu den Synonymen'], esel: ['Eselsbrücken', 'Zu den Eselsbrücken'], artikel: ['Artikel', 'Zu den Artikeln'],
  wissen: ['Erklärungen', 'Zu den Erklärungen'], thema: ['Erklärung', 'Zur Erklärung'], ueben: ['Übung', 'Zurück zur Übung'], skala: ['Lesetempo', 'Zum Lesetempo'],
  lesen: ['Lesen', 'Zurück zum Lesen'], karten: ['Lernkarten', 'Zu den Lernkarten'], sprechen: ['Sprechen', 'Zurück zum Sprechen'],
};
let trail = [];         // the screens you came through (trail.js)
const alive = name => ({ runde: state.current, ueben: drill, lesen: lese, sprechen: talk, karten: flash?.queue.length, thema: topicId, einstellungen: 1, konto: 1, freunde: 1, schwach: 1, grammatik: 1, karte: 1, synonyme: 1, esel: 1, artikel: 1, wissen: 1, skala: 1, home: 1, alle: 1, fortschritt: 1 })[name];
const prev = () => previous(trail, alive, state.current ? 'runde' : root);
const backBtn = (action = 'back') => `<button class="icon-btn" data-action="${action}">‹ ${NAMES[prev()][0]}</button>`;
// Only where nothing is running: inside an exercise the bar would be a way to lose the place by accident.
const NAV_SCREENS = ['home', 'alle', 'fortschritt', 'schwach', 'grammatik', 'karte', 'synonyme', 'esel', 'artikel', 'wissen', 'skala', 'freunde', 'freund'];

const standalone = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const today = () => localDate();

function commit(next) {
  state = next; S.save(state);
  if (!sync.dirty) { sync = { ...sync, dirty: true }; Y.saveSync(sync); }
  if (!konto.dirty) box.set({ ...konto, dirty: true });
  // Many small changes in a row become one upload.
  if (O.signedIn(konto)) { clearTimeout(kontoTimer); kontoTimer = setTimeout(kontoSync, 20000); }
}

// Replaces the state on this device with the one from the account.
function takeOver(next, rev) {
  state = next; S.save(state); D.clearDrill(); drill = null; lese = null; talk = null; flash = null;
  if (!sync.dirty) { sync = { ...sync, dirty: true }; Y.saveSync(sync); }
  box.set({ ...konto, owner: konto.userId, rev, dirty: false, lastPush: Date.now(), lastError: null });
}

// Keeps device and account the same. Without internet nothing is lost, the next call catches up.
async function kontoSync() {
  if (!O.signedIn(konto) || konto.owner !== konto.userId || kontoBusy || wahl) return;
  kontoBusy = true; clearTimeout(kontoTimer);
  const user = konto.userId;
  const same = () => O.signedIn(konto) && konto.userId === user;
  try {
    if (konto.dirty) {
      box.set({ ...konto, dirty: false });   // changes made while sending set it again
      const r = await O.push(box, state);
      if (!same()) { if (!r.ok) box.set({ ...konto, dirty: true }); return; }
      if (r.ok) box.set({ ...konto, rev: r.rev, lastPush: Date.now(), lastError: null });
      else {
        box.set({ ...konto, dirty: true, lastError: r.conflict ? null : r.error });
        if (r.conflict) wahl = r.conflict;
      }
    } else {
      const seen = await O.fetchRev(box);
      // Only on quiet screens, never under a running exercise.
      const quiet = () => same() && !konto.dirty && !state.current && ['home', 'einstellungen', 'konto'].includes(screen);
      if (seen.ok && seen.rev > konto.rev && quiet()) {
        const there = await O.fetchStand(box);
        if (there.ok && there.state && quiet()) { takeOver(there.state, there.rev); toast('Stand aus deinem Konto geladen'); if (screen === 'home') render(); }
      } else if (seen.ok && same()) box.set({ ...konto, lastError: null });
    }
    if (same() && !wahl && !konto.lastError) await sendKarte();
  } finally { kontoBusy = false; }
  if (screen === 'einstellungen' && !document.activeElement?.matches('input')) render();
  if (screen === 'konto' && (O.signedIn(konto) && konto.name || wahl)) render();
  if (wahl && screen === 'home') show('konto');
}

// The card for friends goes out whenever something on it changed.
const meineKarte = () => F.karte(state, today(), { geteilt: !!state.settings.teilen, schwach: weakSpots().map(w => w.title) });
async function sendKarte() {
  if (!konto.name) return { ok: true };
  const user = konto.userId, k = meineKarte(), txt = JSON.stringify(k);
  if (txt === konto.karte) return { ok: true };
  const r = await O.saveKarte(box, k);
  if (r.ok && konto.userId === user && O.signedIn(konto)) box.set({ ...konto, karte: txt });
  return r;
}

const typing = () => !!document.activeElement?.matches('input');
async function ladeFreunde(force = false) {
  if (!O.signedIn(konto) || !konto.name || (!force && Date.now() - freundeAt < 60000)) return;
  freundeAt = Date.now();
  const user = konto.userId, r = await O.fetchFreunde(box);
  if (!O.signedIn(konto) || konto.userId !== user) return;
  if (r.ok) box.set({ ...konto, freunde: { liste: r.data, at: Date.now() } }); else freundeAt = 0;
  freundMsg = r.ok ? '' : r.error;
  if (['freunde', 'freund', 'home', 'fortschritt'].includes(screen) && !typing()) render();
}
async function ladeEinladung(neu = false) {
  const r = await O.fetchInvite(box, neu);
  if (r.ok) einladung = r.data; else freundMsg = r.error;
  if (screen === 'freunde' && !typing()) render();
}
const anfragen = () => (konto.freunde?.liste || []).filter(f => f.art === 'anfrage');

// After the code was right: name, then bring the two learning states together.
async function kontoStart() {
  const n = await O.fetchName(box);
  if (n.ok) box.set({ ...konto, name: n.name });
  const there = await O.fetchStand(box);
  if (!there.ok || !n.ok) { kontoMsg = there.error || n.error; render(); return; }
  const what = O.afterSignIn(state, there, konto);
  // Another person's GitHub key must not receive this person's progress.
  if (konto.owner && konto.owner !== konto.userId) { sync = Y.emptySync(); Y.saveSync(sync); }
  if (what === 'laden') takeOver(there.state, there.rev);
  else if (what === 'leer') { takeOver(S.emptyState(), 0); box.set({ ...konto, dirty: true }); }
  else if (what === 'hochladen') box.set({ ...konto, owner: konto.userId, rev: there.rev, dirty: true });
  else wahl = there;
  kontoMsg = '';
  render(); kontoSync();
}

// Sends the state to GitHub when something changed. Failures stay quiet and retry later.
async function autoSync(force = false) {
  if (!force) { kontoSync(); ladeFreunde(); }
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

/* ---------- practice clock (outside a round) ---------- */
// A round measures its own blocks. Everything started from the home screen is measured here.
let lastInput = Date.now(), lastBeat = Date.now(), unsaved = 0;
for (const ev of ['pointerdown', 'keydown', 'scroll', 'touchmove']) window.addEventListener(ev, () => { lastInput = Date.now(); }, { passive: true, capture: true });

function practising() {
  if (state.current || document.visibilityState !== 'visible') return false;
  if (screen === 'ueben') return drill?.view === 'q';
  if (screen === 'karten') return true;
  if (screen === 'tempo') return scroller?.phase === 'lauf' && !scroller.paused;
  if (screen === 'lesen') return ['read', 'laut', 'fragen'].includes(lese?.phase);
  return screen === 'sprechen' && ['prep', 'rec', 'listen'].includes(talk?.phase);
}

function flushPractice() {
  if (unsaved < 1) return;
  const s = Math.floor(unsaved); unsaved -= s;
  commit(T.addPractice(state, today(), s));
}

setInterval(() => {
  const now = Date.now();
  // Recording, playback and the teleprompter run without touching the screen.
  const handsFree = !!audio || screen === 'tempo' || !!document.querySelector('audio') && !document.querySelector('audio').paused;
  if (practising()) unsaved += T.activeSeconds(lastBeat, now, lastInput, handsFree);
  lastBeat = now;
  if (unsaved >= 15) flushPractice();
  loadUpdate();
}, 1000);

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
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 3500);
}

// One article pack a day belongs to the plan. More is always possible in the trainer.
const artDone = () => !!T.dayDone(state.progress, today()).artikel;
const artOpen = () => !artDone() && !!K.nextPack(state.progress.artikel);

function roundPreview(minutes) {
  // No due cards: the review block is skipped and its time goes to grammar.
  return buildRound(minutes, { dueCards: C.dueCount(state.cards, today()), date: today(), lautDone: loudDone(), artikel: artOpen() });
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

/* ---------- new version ---------- */
const PLACE_KEY = 'ika-deutsch-nach-update';
// moving: the person is changing screens anyway, so there is no need to wait for a pause.
function loadUpdate(moving = false) {
  if (!updateReady || document.visibilityState !== 'visible') return false;
  const typing = !moving && [...$app.querySelectorAll('input, textarea')].some(i => i === document.activeElement || (i.value && i.value !== i.defaultValue && !['checkbox', 'radio', 'range'].includes(i.type)));
  const busy = !!audio || (screen === 'sprechen' && ['prep', 'listen'].includes(talk?.phase)) || !!drag || sliding || syncing || kontoBusy || !!talk?.gram?.loading || !!ueb.loading;
  if (!U.mayReload({ screen, trail, busy, typing, idle: moving ? Infinity : Date.now() - lastInput })) return false;
  updateReady = false;
  flushPractice();
  sessionStorage.setItem(PLACE_KEY, JSON.stringify({ screen, root, trail, y: moving ? 0 : window.scrollY, at: Date.now() }));
  location.reload();
  return true;
}

/* ---------- screens ---------- */
function show(name) {
  flushPractice();
  scrollAt[screen] = window.scrollY;
  if (name !== screen) { stopAudio(true); stopScroll(); }
  way = slid ? '' : byTab || name === screen ? 'fade' : goingBack || ROOT[name] || trail.includes(name) ? 'zurueck' : 'vor';
  if (ROOT[name]) root = name;
  trail = walk(trail, screen, name, byTab);
  screen = name;
  if (name === 'freunde') { freundMsg = ''; ladeFreunde(true); ladeEinladung(); }
  clearInterval(tick);
  clearTimeout(autoNext);
  if (name === 'home' && !state.current) keepAwake(false);
  if (loadUpdate(true)) return;
  render();
  window.scrollTo(0, goingBack ? scrollAt[name] || 0 : 0);
  const h = $app.querySelector('h1');
  if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  // The map is long: open it at the level that comes next.
  if (name === 'karte' && !goingBack) $app.querySelector('.node.next')?.scrollIntoView({ block: 'center' });
}

let painted = null;
let way = 'fade', byTab = false;   // how the next screen comes in
let slid = false;                  // the finger already moved the next screen in
let lastBar = null;                // where the progress bar stood before
const viewKey = () => [screen, drill?.view, drill?.run && drill.run.pos - (drill.ans ? 1 : 0), lese?.phase, talk?.phase, flash?.queue[0]?.front, flash?.queue.length, topicId, screen === 'konto' && kontoPhase(), state.current?.index].join('|');

// For screen readers: says one short sentence instead of reading the whole page again.
const say = text => { document.getElementById('say').textContent = text; };

const scrollAt = {};      // list screens keep their place
let goingBack = false;    // set while a "‹" button is handled

const views = { home, alle, zeit, runde, ende, einstellungen, karte, ueben, wissen, thema, sprechen, lesen, tempo, skala, synonyme, karten, esel, artikel, schwach, grammatik, fortschritt, konto: kontoSeite, freunde: freundeSeite, freund: freundSeite, willkommen };
function render() {
  // Only new content fades in. An answer or a selection changes in place, without the page flashing.
  const key = viewKey();
  $app.innerHTML = `<div class="${key === painted ? '' : way}">${views[screen]()}</div>`;
  painted = key; way = 'fade';
  document.body.classList.toggle('ruhig', screen === 'tempo' || (screen === 'lesen' && ['read', 'laut'].includes(lese?.phase)));
  renderNav();
  neuKnopf();
  afterRender();
  if (screen === 'runde') startTicker();
}

/* ---------- bar at the bottom ---------- */
function renderNav() {
  const nav = document.getElementById('nav');
  const on = !state.current && (NAV_SCREENS.includes(screen) || (screen === 'sprechen' && talk?.phase === 'intro'));
  nav.hidden = !on;
  document.body.classList.toggle('mitnav', on);
  if (!nav.firstChild) nav.innerHTML = `<i class="navmark" aria-hidden="true"></i>${TABS.map(([id, icon, name]) => `<button data-tab="${id}">${ic(icon)}${name}</button>`).join('')}`;
  const at = screen === 'sprechen' ? 'sprechen' : root;
  const to = String(TABS.findIndex(t => t[0] === at)), from = nav.style.getPropertyValue('--tab');
  nav.style.setProperty('--tab', to);
  // The drop stretches on the way and settles again.
  if (from && from !== to && on) move(nav.querySelector('.navmark'), [{ scale: '1 1' }, { scale: '1.28 .86', offset: .35 }, { scale: '.95 1.05', offset: .75 }, { scale: '1 1' }], LANG_MS, { easing: 'ease-out' });
  for (const b of nav.querySelectorAll('button')) b.dataset.tab === at ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
}

document.getElementById('nav').addEventListener('click', e => {
  const id = e.target.closest('[data-tab]')?.dataset.tab;
  if (!id) return;
  if (id === screen) { window.scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' }); return; }
  byTab = true;
  if (id === 'sprechen') startTalk(false); else show(id);
  byTab = false;
});

/* ---------- motion ---------- */
// Every movement says what happened or where it goes. With "reduce motion" on the iPhone nothing moves.
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const MITTEL = 220, LANG_MS = 380;
function move(el, frames, duration, more = {}) {
  if (el && !calm.matches) el.animate(frames, { duration, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards', ...more });
}

function openLock(dot, delay = 0) {
  if (!dot || calm.matches) return;
  const number = dot.innerHTML;
  dot.innerHTML = ic('lock');
  move(dot, [{ transform: 'none' }, { transform: 'scale(.82)', offset: .4 }, { transform: 'scale(1.12)', offset: .75 }, { transform: 'none' }], LANG_MS, { delay });
  setTimeout(() => { dot.innerHTML = number; }, delay + LANG_MS * .4);
}

const FLAME_KEY = 'ika-deutsch-flamme';
function afterRender() {
  // The bar grows from where it was. A new exercise starts without that.
  const bar = ['ueben', 'karten'].includes(screen) && !drill?.result ? $app.querySelector('.qbar i') : null;
  const now = bar ? { of: screen + (drill?.info?.title || ''), share: +bar.dataset.share } : null;
  if (now && lastBar && now.of === lastBar.of && now.share !== lastBar.share) move(bar, [{ transform: `scaleX(${lastBar.share})` }, { transform: `scaleX(${now.share})` }], LANG_MS);
  lastBar = now;
  // The flame lights up once a day, at the moment the day counts.
  const flame = $app.querySelector('.flame.lit');
  if (flame && localStorage.getItem(FLAME_KEY) !== today()) {
    localStorage.setItem(FLAME_KEY, today());
    move(flame, [{ transform: 'scale(.5)', opacity: .3 }, { transform: 'scale(1.35)', opacity: 1, offset: .6 }, { transform: 'none' }], LANG_MS, { delay: MITTEL });
  }
  if (screen === 'karte' && justOpened) { justOpened = false; openLock($app.querySelector('.node.next .dotn'), 400); }
}

const qbar = share => `<div class="qbar"><i data-share="${share}" style="transform:scaleX(${share})"></i></div>`;
const WAVE = `<div class="wave" id="wave" aria-hidden="true">${'<i></i>'.repeat(9)}</div>`;

// The one thing that is due now. Returns what the big card on the home screen shows.
function todayStep() {
  if (state.current) return { top: 'Runde läuft', title: `Weiter mit Block ${state.current.index + 1} von ${state.current.blocks.length}`, note: '', btn: 'Runde fortsetzen', action: 'resume' };
  const open = D.loadDrill();
  if (open) return { top: 'Angefangen', title: open.info.title, note: open.kind === 'frei' ? 'Dein Stand ist gespeichert.' : `Weiter bei Aufgabe ${Math.min(open.run.pos + 1, open.run.queue.length)} von ${open.run.queue.length}`, btn: 'Weitermachen', action: 'drillResume' };
  if (!state.progress.placement) return { top: 'Zum Start', title: 'Einstufungstest', note: '21 Aufgaben, etwa 5 Minuten. Danach startest du an der richtigen Stelle.', btn: 'Test starten', action: 'placement' };
  const due = C.dueCount(state.cards, today()), weak = weakSpots()[0], next = G.nextStep(state.progress), text = nextRead();
  const steps = T.dayPlan(state.progress, today(), { due, weak: !!weak, hasLevel: !!next, hasText: !!text, hasArtikel: artOpen() });
  const i = steps.findIndex(s => !s.done);
  if (i < 0) return { top: 'Für heute fertig', title: 'Alles geschafft, stark!', note: due ? `${due} Karten warten noch. Sie kommen morgen dran, oder du nimmst sie gleich mit.` : 'Wenn du noch Lust hast, such dir unten etwas aus.', btn: due ? 'Noch mehr wiederholen' : null, action: 'playReview', steps };
  const s = steps[i];
  const read = R.readToday(state.progress.reading, [...LANG, ...TEXTE], today());
  const card = {
    review: () => ({ title: `${s.n} ${s.n === 1 ? 'Karte' : 'Karten'} wiederholen`, note: `etwa ${Math.ceil(s.n / 5)} Min${due > s.n ? ` · ${due} sind fällig, ${s.n} reichen für heute` : ''}`, action: 'playReview' }),
    schwach: () => ({ title: weak.title, note: `etwa 3 Min · deine größte Schwachstelle, ${weak.n} ${weak.n === 1 ? 'Satz sitzt' : 'Sätze sitzen'} noch nicht`, action: 'weakTop' }),
    level: () => ({ title: next.title, note: `etwa 3 Min · ${next.type === 'boss' ? 'Boss-Kampf' : 'neues Level'}, ${next.world}`, action: 'playNextHome' }),
    artikel: () => ({ title: 'Der, die oder das?', note: `etwa 4 Min · ${K.nextPack(state.progress.artikel).titel}, 20 Wörter`, action: 'artStart' }),
    lesen: () => ({ title: text.titel, note: `etwa ${R.READ_MINUTES} Min · lesen und Fragen beantworten`, action: 'readStart' }),
    sprechen: () => read ? { title: 'Frage zum Text beantworten', note: `etwa 4 Min · "${read.titel}", zwei Versuche`, action: 'talkStart' }
      : { title: 'Frei sprechen', note: `etwa 3 Min · ${todayTalkTopic().text}`, action: 'talkStart' },
  }[s.id]();
  return { top: `Heute für dich · Schritt ${i + 1} von ${steps.length}`, btn: 'Jetzt starten', steps, now: i, ...card };
}

const tile = (attr, icon, name, note) => `<button class="tile" ${attr}>${ic(icon)}<b>${name}</b><span>${note}</span></button>`;

function home() {
  const t = S.todayStats(state, today()), st = G.streakInfo(state, today());
  const c = state.current, h = todayStep();
  const weak = weakSpots()[0], m = G.mapStats(state.progress), due = C.dueCount(state.cards, today());
  return `
    <div class="bar"><span class="streakline">${ic('flame', `flame ${st.todayCounted ? 'lit' : ''}`)}<b>${st.streak} ${st.streak === 1 ? 'Tag' : 'Tage'}</b></span>
      <button class="icon-btn" data-go="einstellungen">Einstellungen</button></div>
    <h1>${greeting()}${konto.name ? `, ${O.esc(konto.name)}` : ''}.</h1>
    <p class="mute">${t.seconds ? `Heute ${minText(t.seconds)} geübt. ` : ''}${st.todayCounted ? '<b class="ok">Der Tag zählt ✓</b>' : `Noch ${Math.ceil(st.todayMissingSeconds / 60)} Min, dann zählt der Tag.`}</p>

    ${anfragen().length && !c ? `<button class="card cardbtn" data-go="freunde"><b>${O.esc(anfragen()[0].name)} möchte dein Freund sein</b><br><span class="small mute">Tippen zum Ansehen</span>${ic('right', 'chev')}</button>` : ''}
    <section class="card hero glas">
      <span class="small mute">${h.top}</span>
      ${h.steps ? `<div class="daybar" aria-hidden="true">${h.steps.map((x, k) => `<i class="${x.done ? 'done' : k === h.now ? 'now' : ''}"></i>`).join('')}</div>` : ''}
      <h2>${h.title}</h2>
      ${h.note ? `<p class="small mute">${h.note}</p>` : ''}
      ${h.btn ? `<button class="btn lemon-btn" data-action="${h.action}">${h.btn}</button>` : ''}
    </section>
    ${c ? '<button class="btn ghost" data-action="abort">Runde beenden</button>' : `
    <div class="tiles">
      ${tile('data-action="weakOpen"', 'target', 'Schwachstellen', weak ? weak.title : 'Gerade keine')}
      ${tile('data-action="playReview"', 'repeat', 'Wiederholung', due ? `${due} fällig` : 'Nichts fällig')}
      ${tile('data-go="karte"', 'map', 'Level-Karte', `${m.levelsDone} von ${m.levelsTotal}`)}
      ${tile('data-action="readStart"', 'book', 'Lesen', nextRead() ? `${R.READ_MINUTES} Minuten` : 'Alles gelesen')}
    </div>
    <div class="row"><button class="btn ghost" data-go="zeit">${ic('timer')} Runde mit Timer</button></div>`}

    ${standalone ? '' : `
      <div class="card">
        <h2>Tipp: als App speichern</h2>
        <p class="small mute">Teilen-Symbol, dann "Zum Home-Bildschirm". Nur dort bleibt dein Fortschritt sicher gespeichert und die Spracherkennung funktioniert. Safari und App haben getrennte Speicher.</p>
      </div>`}`;
}

// Everything to practise, in one place.
function alle() {
  const weak = weakSpots()[0], m = G.mapStats(state.progress), due = C.dueCount(state.cards, today());
  return `
    <div class="bar"><span></span></div>
    <h1>Üben</h1>
    <p class="mute">Such dir aus, worauf du Lust hast.</p>
    <div class="tiles" style="margin-top:18px">
      ${tile('data-action="weakOpen"', 'target', 'Schwachstellen', weak ? weak.title : 'Gerade keine')}
      ${tile('data-action="playReview"', 'repeat', 'Wiederholung', due ? `${due} fällig` : 'Nichts fällig')}
      ${tile('data-go="karte"', 'map', 'Level-Karte', `${m.levelsDone} von ${m.levelsTotal}`)}
      ${tile('data-action="freeGrammar"', 'pencil', 'Grammatik', 'Gemischt, endlos')}
      ${tile('data-action="readStart"', 'book', 'Lesen', nextRead() ? `${R.READ_MINUTES} Minuten` : 'Alles gelesen')}
      ${tile('data-go="artikel"', 'flag', 'Der, die, das', `${K.learned(state.progress.artikel).length} von ${K.total()}`)}
      ${tile('data-go="synonyme"', 'swap', 'Synonyme', `${Q.learned(state.progress.syn).length} gelernt`)}
      ${tile('data-go="esel"', 'bulb', 'Eselsbrücken', `${E.doneCount(state.progress.esel)} von ${ESEL.length}`)}
      ${tile('data-go="wissen"', 'info', 'Erklärungen', 'Zum Nachlesen')}
    </div>`;
}

/* ---------- weak spots ---------- */

const weakSpots = () => D.weakSpots(state.progress.mistakes, state.cards);

function schwach() {
  const list = weakSpots().slice(0, 6);
  return `
    <div class="bar">${backBtn()}<span></span></div>
    <h1>Deine Schwachstellen</h1>
    <p class="mute">${list.length ? 'Aus deinen echten Fehlern. Sitzt ein Satz in der Wiederholung, verschwindet er hier.' : 'Gerade keine offenen Fehler. Mach ein neues Level, dann siehst du hier, was noch wackelt.'}</p>
    ${list.map((w, i) => `
      <button class="card cardbtn" data-weak="${w.key}" style="margin:10px 0">
        ${i === 0 ? '<span class="tag">zuerst üben</span>' : ''}
        <h2 style="margin:4px 0 0">${w.title}</h2>
        <span class="small mute">${w.world} · ${w.n} ${w.n === 1 ? 'Satz wackelt' : 'Sätze wackeln'}</span>
        ${ic('right', 'chev')}
      </button>`).join('')}
    ${list.some(w => w.key === 'w2-6') ? '' : '<button class="btn ghost" data-weak="w2-6">Training: Wo oder wohin?</button>'}`;
}

/* ---------- progress ---------- */

function fortschritt() {
  const st = C.deckStats(state.cards, today()), all = S.totals(state);
  return `
    <div class="bar"><span></span></div>
    <h1>Dein Stand</h1>
    ${statusCard()}
    <button class="card cardbtn" data-go="freunde">
      <h2 style="margin:0">Freunde</h2>
      <span class="small mute">${anfragen().length ? `<b class="ok">${nPl(anfragen().length, 'neue Anfrage', 'neue Anfragen')}</b>` : 'Sehen, wie weit die anderen sind'}</span>
      ${ic('right', 'chev')}
    </button>
    ${speakCurves() || '<div class="card"><h2>Sprechen</h2><p class="small mute">Noch keine Aufnahme. Nach der ersten siehst du hier deine Füllwörter, Pausen und dein Tempo.</p><button class="btn" data-action="talkStart">Erste Aufnahme</button></div>'}
    ${O.kiFrei(konto) || state.progress.grammatik?.runs?.length ? `<button class="card cardbtn" data-action="gramOpen">
      <h2 style="margin:0">Grammatik beim Sprechen</h2>
      <span class="small mute">${(() => { const g = GR.stats(state.progress.grammatik, today()); return g.runs ? `${nPl(g.fehler, 'Fehler', 'Fehler')} in 30 Tagen${g.themen[0] ? `, am häufigsten: ${O.esc(topicTitle(g.themen[0].thema))}` : ''}` : 'Deine häufigsten Fehler aus den Aufnahmen'; })()}</span>
      ${ic('right', 'chev')}
    </button>` : ''}
    <button class="card cardbtn" data-action="skala">
      <h2 style="margin:0">Lesetempo</h2>
      <span class="small mute">Skala und Verlauf, leise und laut</span>
      ${ic('right', 'chev')}
    </button>
    <button class="card cardbtn" data-action="weakOpen">
      <h2 style="margin:0">Schwachstellen</h2>
      <span class="small mute">${weakSpots().slice(0, 3).map(w => w.title).join(', ') || 'Gerade keine'}</span>
      ${ic('right', 'chev')}
    </button>
    <div class="card"><h2>Karten-Kasten</h2>${boxes(st)}
      <p class="small mute">${st.total} Karten, ${st.due} heute fällig. Je weiter rechts, desto fester sitzt es.</p></div>
    <p class="small mute" style="text-align:center">${all.days} ${all.days === 1 ? 'Tag' : 'Tage'} geübt · ${Math.round(all.seconds / 60)} Minuten</p>`;
}

const boxes = st => `<div class="boxes">${st.byBox.map((n, i) => `<div><b>${n}</b><span class="small mute">${['1 Tag', '3 Tage', '7 Tage', '14 Tage', '30 Tage'][i]}</span></div>`).join('')}</div>`;

// One measure per chart. Old recordings have no pause seconds, so the second chart counts long pauses.
function speakCurves() {
  const runs = state.progress.speak?.runs;
  const one = (titel, einheit, weniger, value) => lineChart(titel, { einheit, weniger, pts: P.speakCurve(runs, today(), value) });
  const out = one('Füllwörter', 'pro Minute', true, r => r.transcript ? r.fpm : null)
    + one('Lange Pausen', 'pro Minute, über 1,5 Sekunden', true, r => r.longPauses / (r.seconds / 60))
    + one('Sprechzeit', 'Prozent der Aufnahme', false, r => r.speakShare)
    + one('Tempo', 'Wörter pro Minute', null, r => r.wpm || null);
  return out ? `<div class="card"><h2>Sprechen</h2><p class="small mute">Schnitt pro Tag. Tipp auf die Kurve für einzelne Tage.</p>${out}</div>` : '';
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
        <div>${ic('flame', `flame ${st.todayCounted ? 'lit' : ''}`)}<b class="big">${st.streak}</b>
          <span class="mute small">${st.streak === 1 ? 'Tag' : 'Tage'} Streak</span></div>
        <div style="text-align:right"><span class="mute small">Rang</span><b class="rank lemon">${r.name}</b></div>
      </div>
      <div class="xpbar" role="progressbar" aria-valuenow="${Math.round(r.share * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(r.share * 100)}%"></i></div>
      <p class="small mute" style="display:flex;justify-content:space-between;gap:8px">
        <span>${xp} XP${r.next ? ` · noch ${r.toNext} bis ${r.next}` : ' · Ziel erreicht'}</span>
        <span>${st.jokers ? `${ic('shield')} ${st.jokers} Joker` : ''}</span></p>
      <p class="small" style="margin-top:8px">${todayHint}</p>
    </div>`;
}

function karte() {
  const p = state.progress;
  const next = G.nextStep(p);
  return `
    <div class="bar">${backBtn()}<span class="mute small">${G.mapStats(p).levelsDone} / ${G.mapStats(p).levelsTotal}</span></div>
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
              <span class="dotn">${st === 'done' ? ic('check') : st === 'locked' ? ic('lock') : li + 1}</span>
              <span class="ntitle">${t}</span>${isNext ? '<span class="tag">jetzt</span>' : ''}</button></li>`;
          }).join('')}
          <li class="node boss ${boss}"><button data-level="${wi}:boss">
            <span class="dotn">${ic(boss === 'done' ? 'crown' : 'flag')}</span>
            <span class="ntitle">Boss: ${D.BOSS_SIZE} gemischte Aufgaben</span></button></li>
        </ol>` : `<p class="small mute">${ic('lock')} Öffnet sich, wenn du den Boss von Welt ${wi} besiegst. ${p.placement ? '' : 'Oder schalte sie mit dem Einstufungstest direkt frei.'}</p>`}
      </section>`;
    }).join('')}`;
}

function zeit() {
  const r = roundPreview(pickedMinutes);
  const noCards = C.dueCount(state.cards, today()) === 0;
  return `
    <div class="bar">${backBtn()}<span></span></div>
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
      ${noCards ? '<p class="small mute">Heute sind keine Karten fällig, die Zeit geht in die anderen Blöcke.</p>' : C.dueCount(state.cards, today()) > T.NEW_LIMIT ? `<p class="small mute">${C.dueCount(state.cards, today())} Karten warten. Darum machen neue Level und Synonyme heute Pause.</p>` : ''}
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
    ${b.id === 'grammatik' ? grammarCard() : b.id === 'wiederholung' ? reviewCard() : b.id === 'sprechen' ? talkCard() : b.id === 'lesen' ? readCard() : b.id === 'autoscroll' ? scrollCard() : b.id === 'synonyme' ? synCard() : b.id === 'artikel' ? artCard() : ''}
    <div class="row" style="margin-top:12px">
      <button class="btn ghost" data-action="skip">Überspringen</button>
      <button class="btn ghost" id="doneBtn" data-action="done">Fertig</button>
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
    ? `${ic('flame', 'flame lit')} Streak: <b>${st.streak} ${st.streak === 1 ? 'Tag' : 'Tage'}</b>`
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

const kontoPhase = () => O.signedIn(konto) ? (wahl ? 'wahl' : konto.owner !== konto.userId ? 'laden' : konto.name ? 'da' : 'name') : O.waitingFor(konto) ? 'code' : neuMail ? 'einladung' : 'mail';
const kontoStatus = () => wahl ? '<b>Zwei verschiedene Stände gefunden. Öffne dein Konto und wähle einen aus.</b>' : konto.lastError ? `<span class="skip">${konto.lastError}</span>` : konto.dirty ? 'Wird gleich gesichert.' : `<span class="ok">✓ gesichert${konto.lastPush ? ' ' + timeText(konto.lastPush) : ''}</span>`;
const standText = s => { const t = S.totals(s); return `${t.days} ${t.days === 1 ? 'Tag' : 'Tage'} geübt · ${minText(t.seconds)} · ${s.cards.length} Karten`; };

function kontoSeite() {
  const p = kontoPhase(), msg = `<p class="small" role="alert">${kontoMsg}</p>`;
  return `
    <div class="bar">${backBtn()}<span></span></div>
    ${{
      mail: () => `<h1>Anmelden</h1>
        <form class="card" data-form="kontoMail">
          <p class="small mute">Du brauchst kein Passwort. Wir schicken dir einen Code per E-Mail.</p>
          <p class="small"><b>Neu hier?</b> Dann brauchst du danach noch den Einladungscode von einem Freund.</p>
          <label class="small" for="kMail"><b>Deine E-Mail</b></label>
          <input class="search" id="kMail" type="email" autocomplete="email" autocapitalize="off" spellcheck="false" required>
          ${msg}<button class="btn">Code schicken</button>
        </form>
        <p class="small mute">In deinem Konto liegt dein Lernstand. Tonaufnahmen kommen nicht ins Konto. Ohne deine Zustimmung schickt die App sie nirgendwohin.</p>`,
      einladung: () => `<h1>Neues Konto</h1>
        <form class="card" data-form="kontoEinladung">
          <p class="small"><b>${O.esc(neuMail)}</b> hat noch kein Konto. <b>Es wurde noch keine E-Mail verschickt.</b> Gib zuerst den Einladungscode ein, den dir dein Freund geschickt hat.</p>
          <label class="small" for="kInvite"><b>Einladungscode von deinem Freund</b></label>
          <input class="search" id="kInvite" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" value="${konto.invite ? F.showInvite(konto.invite) : ''}" placeholder="12345-ABCDE" required>
          ${msg}<button class="btn">Konto anlegen</button>
          <button type="button" class="btn ghost" data-action="kontoZurueck">Andere E-Mail</button>
        </form>
        ${datenschutz()}`,
      code: () => `<h1>Code eingeben</h1>
        <form class="card" data-form="kontoCode">
          <p class="small">Wir haben einen Code an <b>${O.esc(O.waitingFor(konto))}</b> geschickt. Das kann ein paar Minuten dauern. Schau auch im Spam nach.</p>
          <label class="small" for="kCode"><b>Code aus der E-Mail</b></label>
          <input class="search" id="kCode" inputmode="numeric" autocomplete="one-time-code" maxlength="12" required>
          ${msg}<button class="btn">Anmelden</button>
          <button type="button" class="btn ghost" id="kNeu" data-action="kontoNeuerCode"></button>
          <p class="small mute">Nach einem neuen Code gilt der alte nicht mehr.</p>
          <button type="button" class="linkbtn" data-action="kontoZurueck">Andere E-Mail</button>
        </form>`,
      laden: () => `<h1>Einen Moment</h1><div class="card"><p>${kontoMsg || 'Dein Konto wird geladen.'}</p>
        ${kontoMsg ? '<button class="btn" data-action="kontoNochmal">Noch mal versuchen</button>' : ''}</div>`,
      wahl: () => `<h1>Welcher Stand gilt?</h1>
        <p>Auf diesem Gerät und in deinem Konto liegt nicht derselbe Lernstand. <b>Der andere wird ersetzt.</b></p>
        <div class="card"><h2>Dieses Gerät</h2><p class="small">${standText(state)}</p><button class="btn" data-action="kontoGeraet">Diesen behalten</button></div>
        <div class="card"><h2>Dein Konto</h2><p class="small">${standText(wahl.state)}</p><button class="btn" data-action="kontoLaden">Diesen behalten</button></div>
        <button class="btn ghost" data-action="export">Vorher Backup von diesem Gerät speichern</button>`,
      name: () => `<h1>Wie heißt du?</h1>
        <form class="card" data-form="kontoName">
          <label class="small" for="kName"><b>Dein Name in der App</b></label>
          <input class="search" id="kName" autocomplete="given-name" maxlength="30" required>
          ${msg}<button class="btn">Speichern</button>
        </form>`,
      da: () => `<h1>Dein Konto</h1>
        <div class="card"><h2>${O.esc(konto.name)}</h2><p class="small mute">${O.esc(konto.email)}</p><p class="small">${kontoStatus()}</p>
          <button class="btn" data-action="kontoJetzt">Jetzt sichern</button>
          <button class="btn ghost" data-action="kontoRaus">Abmelden</button></div>
        <div class="card"><h2>Was Freunde sehen</h2>
          <p class="small">Immer: Name, Streak, Übungszeit, XP, Rang und Lernstand.</p>
          <p class="small">Schwachstellen, Lesetempo und Füllwörter: <b>${state.settings.teilen ? 'sichtbar' : 'nicht sichtbar'}</b></p>
          <button class="btn ghost" data-action="kontoTeilen" aria-pressed="${!!state.settings.teilen}">${state.settings.teilen ? 'Nicht mehr zeigen' : 'Auch zeigen'}</button></div>
        ${O.kiFrei(konto) ? `<div class="card"><h2>KI-Prüfung beim Sprechen</h2>
          <p class="small">Die KI-Prüfung ist <b>${GR.kiErlaubt(state.settings) ? 'eingeschaltet' : 'ausgeschaltet'}</b>.</p>
          ${KI_TEXT}
          <button class="btn ghost" data-action="kiSchalter" aria-pressed="${GR.kiErlaubt(state.settings)}">${GR.kiErlaubt(state.settings) ? 'Ausschalten' : 'Zustimmen und einschalten'}</button></div>` : ''}
        ${datenschutz()}
        <div class="card"><h2>Konto löschen</h2><p class="small mute">Löscht dein Konto und den Lernstand darin. Der Stand auf diesem Gerät bleibt.</p>
          <button class="btn danger" data-action="kontoWeg">Konto löschen</button></div>`,
    }[p]()}`;
}

// What a user agrees to. Google's terms (ai.google.dev/gemini-api/terms, read 22.12.2026): outside the
// EEA, Switzerland and the UK free use may improve Google's products, and users must be 18.
const KI_TEXT = `<p class="small">Mit deinem Ja geht deine Aufnahme nach dem Sprechen an die KI Gemini von Google. Sie schreibt den Text ab, sucht Fehler, prüft deine vier Schritte und schreibt Übungen dazu.</p>
  <p class="small">Die App löscht die Aufnahme bei Google gleich nach dem Abschreiben. Google kann Daten trotzdem eine Zeit lang speichern und sie außerhalb der EU auch zum Verbessern seiner Produkte nutzen.</p>
  <p class="small mute">Sag nichts Geheimes. Nur ab 18 Jahren. Du kannst das jederzeit im Konto ausschalten.</p>`;

const datenschutz = () => `<details class="card"><summary class="linkbtn">Was wird gespeichert?</summary>
  <p class="small">In deinem Konto liegen deine E-Mail, dein Name, dein Lernstand (auch Mitschriften und Fehler vom Sprechen, aber keine Tonaufnahmen) und deine Freundschaften.</p>
  <p class="small">Die KI-Prüfung von Tonaufnahmen (Google Gemini) ist nicht für alle Konten offen. Aufnahmen gehen nur dorthin, wenn sie für dein Konto frei ist und du zugestimmt hast. Sonst schickt die App sie nirgendwohin.</p>
  <p class="small">Die Mitschrift während der Aufnahme macht die Spracherkennung deines Handys. Je nach Gerät läuft sie über Apple oder Google.</p>
  <p class="small">Die Daten liegen bei Supabase auf einem Server in Frankfurt. Die Mail mit dem Code wird über Google verschickt.</p>
  <p class="small">Andere Nutzer sehen nur, was unter "Was Freunde sehen" steht, und erst, wenn beide zugestimmt haben. Kelvin betreibt die App und könnte technisch auf die Datenbank zugreifen.</p>
  <p class="small">Du kannst dein Konto jederzeit in der App löschen. Dann ist alles weg, was im Konto liegt.</p></details>`;

/* ---------- friends ---------- */
const nPl = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function freundeSeite() {
  if (!O.signedIn(konto) || !konto.name) return `
    <div class="bar">${backBtn()}<span></span></div>
    <h1>Freunde</h1>
    <div class="card"><p>Mit einem Konto kannst du dich mit Freunden verbinden und ihr seht, wie weit der andere ist.</p>
      <button class="btn" data-go="konto">Anmelden</button></div>`;
  const all = konto.freunde?.liste || [], von = a => all.filter(f => f.art === a);
  return `
    <div class="bar">${backBtn()}<span></span></div>
    <h1>Freunde</h1>
    <p class="small" role="alert">${freundMsg}${freundMsg && konto.freunde ? ` Stand: ${timeText(konto.freunde.at)}` : ''}</p>
    ${von('anfrage').map(f => `<div class="card"><span class="tag">Anfrage</span><h2 style="margin:4px 0">${O.esc(f.name)} möchte dein Freund sein</h2>
      <button class="btn" data-frja="${O.esc(f.id)}">Annehmen</button><button class="btn ghost" data-frweg="${O.esc(f.id)}">Ablehnen</button></div>`).join('')}
    ${von('freund').map(f => { const k = F.lesen(f.karte, today()); return `<button class="card cardbtn" data-freund="${O.esc(f.id)}">
      <h2 style="margin:0">${O.esc(f.name)}</h2>
      <span class="small mute">${k ? `${nPl(k.streak, 'Tag', 'Tage')} Streak · ${k.heute >= 60 ? `heute ${minText(k.heute)}` : 'heute noch nicht geübt'}` : 'Noch keine Daten'}</span>${ic('right', 'chev')}</button>`; }).join('')}
    ${von('wartet').map(f => `<div class="card"><h2 style="margin:0">${O.esc(f.name)}</h2><p class="small mute">Wartet auf Bestätigung.</p>
      <button class="linkbtn" data-frweg="${O.esc(f.id)}">Anfrage zurückziehen</button></div>`).join('')}
    ${all.length ? '' : `<p class="mute">${konto.freunde ? 'Noch keine Freunde. Schick jemandem deine Einladung.' : 'Wird geladen.'}</p>`}
    <div class="card"><h2>Einladen</h2>
      ${einladung ? `<p>Dein Code: <b>${F.showInvite(einladung.code)}</b></p><p class="small mute">Gilt bis ${new Date(einladung.bis).toLocaleDateString('de-DE')}. Wer ihn hat, kann ein Konto anlegen und dir eine Anfrage schicken. Du entscheidest dann.</p>
        <button class="btn" data-action="einladen">Einladung schicken</button>
        <button class="linkbtn" data-action="einladungNeu">Neuen Code machen</button>` : '<p class="small mute">Dein Code wird geladen.</p>'}</div>
    <form class="card" data-form="freundCode"><h2>Code von einem Freund</h2>
      <label class="small" for="fCode">Hier eingeben</label>
      <input class="search" id="fCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="14" placeholder="12345-ABCDE" required>
      <button class="btn ghost">Anfrage schicken</button></form>
    <button class="linkbtn" data-go="konto">Was sehen Freunde von mir?</button>`;
}

function freundSeite() {
  const f = (konto.freunde?.liste || []).find(x => x.id === freundId && x.art === 'freund');
  const kopf = `<div class="bar">${backBtn()}<span></span></div>`;
  if (!f) return `${kopf}<h1>Freund</h1><p class="mute">Ihr seid nicht mehr verbunden.</p>`;
  const k = F.lesen(f.karte, today()), p = k?.privat, max = k ? Math.max(600, ...k.woche.map(t => t.sekunden)) : 1;
  const zeile = (name, wert) => `<p style="display:flex;justify-content:space-between;gap:12px;margin:8px 0"><span>${name}</span><b>${wert}</b></p>`;
  return `${kopf}
    <h1>${O.esc(f.name)}</h1>
    ${k ? `<div class="card deep"><div class="status">
        <div>${ic('flame', `flame ${k.heute >= G.STREAK_MIN_SECONDS ? 'lit' : ''}`)}<b class="big">${k.streak}</b> <span class="mute small">${k.streak === 1 ? 'Tag' : 'Tage'} Streak</span></div>
        <div style="text-align:right"><span class="mute small">Rang</span><b class="rank lemon">${k.rang}</b></div></div>
      <p class="small mute">${k.xp} XP</p></div>
    <div class="card"><h2>Letzte 7 Tage</h2>
      <div class="woche" role="img" aria-label="${k.woche.map(t => `${new Date(t.datum + 'T12:00').toLocaleDateString('de-DE', { weekday: 'long' })} ${Math.round(t.sekunden / 60)} Minuten`).join(', ')}">
        ${k.woche.map(t => `<div><b>${t.sekunden >= 30 ? Math.round(t.sekunden / 60) : ''}</b><i style="height:${Math.round(t.sekunden / max * 72)}px"></i><span>${new Date(t.datum + 'T12:00').toLocaleDateString('de-DE', { weekday: 'short' })}</span></div>`).join('')}</div>
      <p class="small mute">Minuten pro Tag. Insgesamt ${k.minuten} Minuten geübt.</p></div>
    <div class="card"><h2>Lernstand</h2>
      ${zeile('Level', `${k.level} von ${G.mapStats({}).levelsTotal}`)}${zeile('Bosse besiegt', k.bosse)}${zeile('Artikel gelernt', k.artikel)}${zeile('Synonyme gelernt', k.synonyme)}${zeile('Texte gelesen', k.texte)}</div>
    ${p ? `<div class="card"><h2>Schwachstellen und Tempo</h2>
      ${p.schwach.length ? `<ul class="bridges">${p.schwach.map(s => `<li>${O.esc(s)}</li>`).join('')}</ul>` : '<p class="small mute">Gerade keine Schwachstellen.</p>'}
      ${zeile('Lesetempo leise', p.leise ? `${p.leise} Wörter/Min` : 'keine Daten')}${zeile('Lesetempo laut', p.laut ? `${p.laut} Wörter/Min` : 'keine Daten')}${zeile('Füllwörter', p.fuell === null ? 'keine Daten' : `${String(p.fuell).replace('.', ',')} pro Min`)}</div>`
    : `<p class="small mute">Schwachstellen und Tempo sind nicht freigegeben.</p>`}
    ${f.stand ? `<p class="small mute" style="text-align:center">Stand: ${timeText(Date.parse(f.stand))}</p>` : ''}` : '<p class="mute">Noch keine Daten. Sie kommen, sobald die App dort das nächste Mal offen ist.</p>'}
    <button class="btn ghost" data-frweg="${O.esc(f.id)}">Freundschaft beenden</button>`;
}

// Opened through an invitation link in the browser. The home screen app has its own storage, so it comes first.
function willkommen() {
  return `
    <h1>Du bist eingeladen</h1>
    <p>So kommst du in die Deutsch-App. Es dauert etwa 2 Minuten.</p>
    <div class="card"><h2>1. Als App speichern</h2><p>iPhone: Tippe in Safari auf <b>Teilen</b> und dann auf <b>Zum Home-Bildschirm</b>.</p><p class="small mute">Android: Browser-Menü, dann "App installieren".</p></div>
    <div class="card"><h2>2. App öffnen</h2><p>Schließ Safari und öffne <b>Deutsch</b> auf deinem Home-Bildschirm.</p></div>
    <div class="card"><h2>3. Anmelden</h2><p>Tippe auf <b>Einstellungen</b>, dann <b>Anmelden</b>. Gib deine E-Mail und diesen Einladungscode ein:</p>
      <p class="big">${F.showInvite(konto.invite)}</p><button class="btn ghost" data-action="codeKopieren">Code kopieren</button></div>
    <button class="linkbtn" data-go="konto">Ohne Speichern hier im Browser weitermachen</button>`;
}

function einstellungen() {
  return `
    <div class="bar">${backBtn()}<span></span></div>
    <h1>Einstellungen</h1>

    <div class="card">
      <h2>Aussehen</h2>
      <p class="small mute">Auto richtet sich nach deinem iPhone.</p>
      <div class="times modus" role="group" aria-label="Aussehen wählen">${[['auto', 'Auto'], ['hell', 'Hell'], ['dunkel', 'Dunkel']].map(([id, name]) => `<button class="time" data-theme-set="${id}" aria-pressed="${window.appTheme?.get() === id}">${name}</button>`).join('')}</div>
    </div>

    <div class="card">
      <h2>Konto</h2>
      ${O.signedIn(konto) ? `<p class="small">Angemeldet als <b>${O.esc(konto.name || konto.email)}</b></p><p class="small">${kontoStatus()}</p>
        <button class="btn ghost" data-go="konto">Konto öffnen</button>`
      : `<p class="small mute">Mit einem Konto ist dein Lernstand gesichert und auf jedem Gerät da.</p>
        <button class="btn" data-go="konto">Anmelden</button>`}
    </div>

    <div class="card">
      <h2>Backup</h2>
      <p class="small mute">Speichert alles als Datei. Per AirDrop an den Mac schicken, dann kann Claude deinen Stand lesen. Oder in "Dateien" sichern.</p>
      <button class="btn ghost" data-action="export">Backup speichern</button>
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
        <label class="small" for="tokenIn"><b>GitHub-Schlüssel</b></label>
        <input id="tokenIn" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_..."
          style="width:100%;font:inherit;border:1px solid var(--edge);border-radius:12px;padding:12px;margin:6px 0;color:inherit">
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
      <p class="small mute">Löscht deinen ganzen Fortschritt auf diesem iPhone${O.signedIn(konto) ? ' und in deinem Konto' : ''}. Vorher besser ein Backup speichern.</p>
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
  if (!n) return '<div class="placeholder">Alle Level geschafft! Nutz die Zeit für deine Schwachstellen.</div><button class="btn lemon-btn" data-action="weakTop">Schwachstelle üben</button>';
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
      <button class="btn lemon-btn" data-action="playReview">${st.due > C.REVIEW_MAX ? `Nächste ${C.REVIEW_MAX} Karten` : 'Wiederholung starten'}</button>
      <p class="small mute">Sätze, die du falsch hattest. Richtig = Karte kommt erst in ein paar Tagen wieder.</p>
    </div>`;
}

// Drills that start from the home screen, not from the level map.
const isSyn = kind => kind === 'syn' || kind === 'synfrei';
const isArt = kind => kind === 'art' || kind === 'artfrei';
const isEsel = kind => kind === 'esel' || kind === 'eselfrei';

function startDrill(kind, wi, li, fromRound) {
  const open = D.loadDrill();
  if (D.sameDrill(open, kind, wi, li)) { resumeDrill(open, fromRound); return; }
  const items = kind === 'test' ? D.placementItems() : kind === 'review' ? C.reviewItems(state.cards, today())
    : kind === 'frei' ? D.freeItems(state.progress.mistakes)
    : kind === 'schwach' ? D.weakItems(wi, state.progress.mistakes)
    : kind === 'gram' ? GR.ownDrill(state.progress.grammatik)
    : kind === 'syn' ? Q.testItems(Q.packById(wi)) : kind === 'synfrei' ? Q.practiceItems(state.progress.syn)
    : kind === 'esel' ? E.testItems(E.packById(wi)) : kind === 'eselfrei' ? E.practiceItems(state.progress.esel)
    : kind === 'art' ? K.testItems(K.packById(wi)) : kind === 'artfrei' ? K.practiceItems(state.progress.artikel)
    : kind === 'boss' ? D.bossItems(wi) : D.levelItems(wi, li);
  if (!items.length) { toast('Gerade nichts zu üben.'); return; }
  const weakTitle = kind === 'schwach' && (() => { const [w, l] = wi.split('-'); return G.WORLDS.find(x => x.id === w).levels[l - 1]; })();
  const info = kind === 'schwach'
    ? { title: weakTitle, world: 'Schwachstelle',
        rule: wi === 'w2-6' ? 'Jeder Ort kommt zweimal: einmal als Ziel, einmal als Standort. Frag dich jedes Mal zuerst: <b>Wohin</b> oder <b>wo</b>?' : `${items.length} Sätze nur zu diesem Thema. Was du früher falsch hattest, kommt zuerst dran.`,
        tip: wi === 'w2-6' ? 'Wohin? Akkusativ: in das Büro. Wo? Dativ: in dem Büro. Im Alltag sagst du dafür "ins" und "im".' : D.levelInfo(G.WORLDS.findIndex(x => x.id === wi.split('-')[0]), wi.split('-')[1] - 1).tip }
    : kind === 'gram'
    ? { title: 'Aus deinen Fehlern', world: 'Grammatik beim Sprechen',
        rule: `${items.length} neue Sätze zu Regeln, die du beim Sprechen verwechselt hast. Was du noch nicht geübt hast, kommt zuerst.`,
        tip: 'Eine KI hat diese Sätze geschrieben und eine zweite hat sie geprüft. Kommt dir trotzdem einer komisch vor, sag Kelvin Bescheid.' }
    : kind === 'esel'
    ? { title: `Test: ${E.packById(wi).titel}`, world: 'Eselsbrücken',
        rule: `${items.length} Aufgaben. Erst fragt die App jede Eselsbrücke ab, dann benutzt du sie in einem Beispiel. Bestanden ab 80 %.`,
        tip: 'Sag dir die Eselsbrücke bei jeder Aufgabe kurz im Kopf vor. Danach kommt sie automatisch in deine Wiederholung.' }
    : kind === 'eselfrei'
    ? { title: 'Eselsbrücken gemischt', world: 'Eselsbrücken', rule: `${items.length} Aufgaben aus allen Paketen, die du schon geschafft hast.`,
        tip: 'Gemischt ist schwerer als ein Thema am Stück, und genau deshalb bleibt es besser.' }
    : kind === 'art'
    ? { title: K.packById(wi).titel, world: 'Der, die, das',
        rule: `Erst ${K.packById(wi).worte.length} Wörter: der, die oder das? Dann ${K.SAETZE} Sätze, da muss der Artikel auch zum Fall passen (den, dem). Bestanden ab 80 %.`,
        tip: 'Antworte aus dem Bauch heraus und zügig. Nur was du falsch hast, kommt in deine Wiederholung.' }
    : kind === 'artfrei'
    ? { title: 'Artikel gemischt', world: 'Der, die, das', rule: `${items.length} Sätze aus allen Paketen, die du schon geschafft hast.`,
        tip: 'Frag dich zuerst: der, die oder das? Und dann: wer, wen oder wem?' }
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
          tip: 'Nach dem Boss kannst du noch 60 Sekunden frei sprechen und die Grammatik dieser Welt gleich benutzen.' }
      : D.levelInfo(wi, li);
  drill = { kind, wi, li, info, fromRound, view: 'rule', run: D.newRun(items, { retry: kind !== 'test' }), prep: null, ans: null, result: null };
  show('ueben');
}

function resumeDrill(open, fromRound) {
  const { savedAt, ...d } = open;
  drill = { ...d, fromRound, view: 'q', prep: null, ans: null, result: null };
  if (D.isOver(drill.run)) {
    if (drill.kind !== 'frei') { screen = 'ueben'; finishDrill(); return; }
    drill.run = D.extendRun(drill.run, D.freeItems(state.progress.mistakes));
  }
  prepItem();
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
  D.saveDrill(drill);
  render();
  say(correct ? 'Richtig.' : `Nicht ganz. Richtig ist: ${plain(solution(drill.ans.item)).replace(/<[^>]+>/g, '')}`);
  const hit = $app.querySelector('.opt.right, .built.good');
  if (correct) {
    move(hit, [{ transform: 'scale(.96)' }, { transform: 'none' }], MITTEL);
    move(hit?.querySelector('.ic path'), [{ strokeDasharray: 24, strokeDashoffset: 24 }, { strokeDasharray: 24, strokeDashoffset: 0 }], LANG_MS, { delay: 80 });
    autoNext = setTimeout(nextItem, 1300);
  } else move($app.querySelector('.opt.wrong, .built.bad'), [0, -6, 5, -3, 0].map(x => ({ transform: `translateX(${x}px)` })), MITTEL, { easing: 'ease-out' });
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
  D.clearDrill();
  flushPractice();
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
  } else if (drill.kind === 'art') {
    const r = K.recordTest(progress.artikel, cards, K.packById(drill.wi), drill.run, date);
    progress = { ...progress, artikel: r.artikel }; cards = r.cards; newlyPassed = r.newlyPassed;
  } else if (['synfrei', 'eselfrei', 'artfrei'].includes(drill.kind)) {
    // Practice only: the review cards keep their own rhythm.
  } else if (drill.kind === 'frei' || drill.kind === 'schwach') {
    progress = D.recordMistakes(progress, drill.run);
  } else if (drill.kind === 'gram') {
    progress = D.recordMistakes({ ...progress, grammatik: GR.recordPractice(progress.grammatik, drill.run.items) }, drill.run);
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
  const wrongIds = D.mistakes(drill.run).map(it => it.id);
  if (['frei', 'schwach', 'gram', 'level', 'boss'].includes(drill.kind)) cards = C.relapse(cards, wrongIds, date);
  // New mistakes come back tomorrow. Due today they would reopen a review that was just finished.
  cards = C.syncFromMistakes(cards, progress.mistakes, C.addDays(date, 1));
  const step = { review: 'review', schwach: 'schwach', level: 'level', boss: 'level', art: 'artikel' }[drill.kind];
  // A level or article pack that was not passed is still open, so the day plan keeps it.
  if (step && (!['level', 'artikel'].includes(step) || sc.passed)) progress = T.markDay(progress, date, step, step === 'review' ? drill.run.items.length : 1);
  const xpBefore = G.totalXp(state);
  commit({ ...state, progress, cards });
  drill.result = { ...sc, newlyPassed, placement, xp: G.totalXp(state) - xpBefore, wrong: D.mistakes(drill.run) };
  drill.view = 'result';
  if (newlyPassed && ['level', 'boss'].includes(drill.kind)) justOpened = true;
  render();
  openLock($app.querySelector('.offen .dotn'), 500);
  window.scrollTo(0, 0);
  autoSync();
}

function leaveDrill() {
  // Asked before the exercise is gone, its own screen is not in the trail.
  const back = prev();
  drill = null;
  show(back);
}

function solution(it) {
  if (it.t === 'o') return D.orderSentence(it);
  return it.s.includes('___') ? plain(D.fill(it.s, it.a)) : `${plain(it.s)} <b>${it.a}</b>`;
}

function ueben() {
  const d = drill;
  if (d.view === 'rule') return `
    <div class="bar">${backBtn('drillQuit')}<span class="mute small">${d.info.world}</span></div>
    <h1>${d.info.title}</h1>
    <div class="card"><p>${d.info.rule}</p></div>
    <div class="card tipcard"><span class="small"><b>${d.kind === 'level' ? 'Eselsbrücke' : 'Gut zu wissen'}</b></span><p>${d.info.tip}</p></div>
    ${d.kind === 'level' && topicFor(d.wi, d.li) ? `<button class="linkbtn" data-topic="${topicFor(d.wi, d.li)}">Ausführlich erklärt: ${TOPICS.find(t => t.id === topicFor(d.wi, d.li)).title} ›</button>` : ''}
    <button class="btn" data-action="drillGo">Los geht's (${d.run.items.length} Aufgaben)</button>`;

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
      <div class="opts ${it.o.every(o => o.length <= 7) ? `short ${it.o.length === 4 ? 'four' : ''}` : ''}">
        ${d.prep.order.map(i => {
          const cls = !a ? '' : it.o[i] === it.a ? 'right' : i === d.prep.chosen ? 'wrong' : 'dim';
          return `<button class="opt ${cls}" data-pick="${i}" ${a ? 'disabled' : ''}>${it.o[i]}${cls === 'right' ? ic('check') : cls === 'wrong' ? ic('x') : ''}</button>`;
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
  const feedback = !a ? '' : `<div class="dock glas">
    <div class="fb ${a.correct ? 'ok' : 'bad'}">
      <b>${a.correct ? 'Richtig!' : 'Nicht ganz.'}</b>
      ${!a.correct && !it.id?.startsWith('art-') && (it.t === 'o' || !it.s.includes('___')) ? `<p>Richtig: ${solution(it)}</p>` : ''}
      <p class="small">${it.e}</p>
      ${!a.correct && itemTopic(it) ? `<button class="linkbtn" data-topic="${itemTopic(it)}">Erklärung ansehen ›</button>` : ''}
    </div>
    <button class="btn ${a.correct ? 'ghost' : ''}" data-action="next">Weiter</button></div>`;
  return `<div class="qpage">
    <div class="bar">${backBtn('drillQuit')}${d.kind === 'frei' ? `<span class="mute small">${D.score(run).right} richtig · <button class="linkbtn" data-action="freiStop">Beenden</button></span>` : `<span class="mute small">${pos} / ${run.queue.length}</span>`}</div>
    ${d.kind === 'frei' ? '' : qbar(run.pos / run.queue.length)}
    <p class="mute small" style="margin-top:10px">${again ? 'Nochmal, diesmal sitzt es' : d.info.title}</p>
    ${body}
    ${feedback}</div>`;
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
  const back = `<button class="btn ghost" data-action="drillQuit">${NAMES[prev()][1]}</button>`;

  if (['frei', 'schwach', 'gram'].includes(d.kind)) return `
    <div class="bar"><span></span></div>
    <h1>${d.kind === 'frei' ? 'Training beendet.' : r.share >= D.PASS ? 'Das wird fester!' : 'Gut geübt.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig${r.total ? ` (${Math.round(100 * r.share)} %)` : ''}.</p>
    ${wrongList}
    <button class="btn ghost" data-action="drillAgain">${d.kind === 'frei' ? 'Weiter trainieren' : d.kind === 'gram' ? 'Nochmal üben' : 'Nochmal 12 Sätze'}</button>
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

  if (isArt(d.kind)) {
    const wrong = [...new Set(r.wrong.map(it => K.wordOf(it.id)))];
    const test = d.kind === 'art', next = K.nextPack(state.progress.artikel);
    return `
    <div class="bar"><span></span></div>
    <h1>${!test ? 'Gut geübt!' : r.passed ? 'Artikel sitzen!' : 'Noch nicht ganz.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig.${test && !r.passed ? ` Du brauchst ${need}.` : ''}</p>
    ${r.xp ? `<div class="card deep"><b class="big lemon">+${r.xp} XP</b><p class="small">${K.packById(d.wi).titel} geschafft.</p></div>` : ''}
    ${wrong.length ? `<div class="card"><h2>Diese nochmal merken</h2><ul class="fixlist">${wrong.map(x => `<li><b>${x.art} ${x.w}</b>${x.sinn ? ` (${x.sinn})` : ''}<br><span class="small mute">${x.satz}${x.merk ? ` ${x.merk}` : ''}</span></li>`).join('')}</ul>${test && r.passed ? '<p class="small mute">Sie kommen morgen in deine Wiederholung.</p>' : ''}</div>` : ''}
    ${test && r.passed && next && !d.fromRound ? `<button class="btn" data-art="${next.id}">Nächstes Paket: ${next.titel}</button>` : ''}
    ${test && r.passed ? '' : `<button class="btn ${test ? '' : 'ghost'}" data-action="drillAgain">${test ? 'Nochmal versuchen' : 'Nochmal üben'}</button>`}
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
      ${boxes(st)}
      <p class="small mute">Je weiter rechts, desto fester sitzt es.${st.due ? ` Es warten noch ${st.due}. Der Rest darf morgen kommen.` : ' Für heute ist alles wiederholt.'}</p>
      ${st.due ? `<button class="btn ghost" data-action="drillAgain">Weiter: ${Math.min(st.due, C.REVIEW_MAX)} Karten</button>` : ''}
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
        ${qbar(p.right / p.total)}`).join('')}
    </div>
    <p class="small mute">Alle Level bleiben spielbar, auch in freigeschalteten Welten. Dein nächster Schritt: <b>${n ? n.title : 'alles geschafft'}</b>.</p>
    ${wrongList}
    ${back}`;

  const passed = r.passed;
  return `
    <div class="bar"><span></span></div>
    <h1>${passed ? (d.kind === 'boss' ? 'Boss besiegt!' : 'Level geschafft!') : 'Noch nicht ganz.'}</h1>
    <p class="mute">${r.right} von ${r.total} beim ersten Versuch richtig.${passed ? '' : ` Du brauchst ${need}.`}</p>
    ${r.xp ? `<div class="card deep"><b class="big lemon">+${r.xp} XP</b>${d.kind === 'boss' && n ? `<p class="small">Neue Welt offen: ${n.world}</p>` : ''}${r.newlyPassed && d.kind === 'level' && n ? `<p class="offen"><span class="dotn">${n.type === 'boss' ? ic('flag') : n.li + 1}</span><span><span class="small mute">Jetzt offen</span><br><b>${n.title}</b></span></p>` : ''}</div>` : ''}
    ${passed && !r.newlyPassed ? '<p class="small mute">Schon vorher geschafft, die XP gab es beim ersten Mal.</p>' : ''}
    ${wrongList}
    ${passed && d.kind === 'boss' && BOSS_THEMEN[G.WORLDS[d.wi].id] ? `<div class="card"><h2>Sprech-Teil</h2><p class="small mute">60 Sekunden frei sprechen und dabei die Grammatik dieser Welt nutzen. Kein Muss, aber genau hier wird aus Wissen Können.</p><button class="btn lemon-btn" data-action="bossTalk">Sprech-Teil starten</button></div>` : ''}
    ${passed && n && D.hasContent(n.wi) ? `<button class="btn" data-action="drillNext">Weiter: ${n.title}</button>` : ''}
    <button class="btn ${passed ? 'ghost' : ''}" data-action="drillAgain">${passed ? 'Nochmal spielen' : 'Nochmal versuchen'}</button>
    ${back}`;
}

/* ---------- synonym trainer ---------- */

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
  const due = C.dueCount(state.cards, today());
  if (due > T.NEW_LIMIT) return `
    <div class="card">
      <h2>Erst wiederholen: ${due} Karten warten</h2>
      <p class="small mute">Neue Wörter bleiben besser, wenn der Stapel klein ist.</p>
      <button class="btn lemon-btn" data-action="playReview">Wiederholung starten</button>
      <button class="linkbtn" data-action="flashStart">Trotzdem neue Wörter: ${p.titel} ›</button>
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
    <div class="bar">${backBtn()}<span class="mute small">${known.size} von ${SYN.length * 10} gelernt</span></div>
    <h1>Synonym-Trainer</h1>
    <p class="mute">Jeden Tag 10 bessere Wörter. Erst Karten, dann der Test.</p>
    ${synCard()}
    <h2 style="margin-top:24px">Wörter nachschlagen</h2>
    <input class="search" id="synSearch" type="search" placeholder="Wort suchen, z.B. wichtig" autocomplete="off" aria-label="Wort suchen">
    <div id="synList">${SYN.map(p => `
      <details class="card syngroup"><summary class="ghead"><b>${p.titel}</b><span class="small mute">${p.worte.filter(x => known.has(x.id)).length} von ${p.worte.length}</span>${ic('right', 'chev')}</summary>
        ${p.worte.map(x => `<details data-find="${`${x.w} ${x.s}`.toLowerCase()}"><summary>${x.w} <span class="mute">→</span> <b>${x.s}</b>${known.has(x.id) ? ' <span class="ok">✓</span>' : ''}</summary><p class="small">${x.satz}<br><span class="mute">${x.info}</span></p></details>`).join('')}
      </details>`).join('')}</div>
    <p class="small mute" id="synNone" hidden>Das Wort ist noch nicht dabei. Sag Claude Bescheid, dann kommt es dazu.</p>`;
}

function filterSyn(text) {
  const q = text.trim().toLowerCase();
  let any = false;
  for (const sec of document.querySelectorAll('.syngroup')) {
    let hit = false;
    for (const d of sec.querySelectorAll('details')) { d.hidden = !d.dataset.find.includes(q); if (!d.hidden) hit = true; }
    sec.hidden = !hit; any ||= hit;
    sec.open = !!q && hit; // a search opens the groups with a hit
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

/* ---------- article trainer ---------- */

// The article block inside a round.
function artCard() {
  const st = state.progress.artikel, p = K.nextPack(st), done = artDone();
  const practice = K.learned(st).length ? `<button class="btn ${done || !p ? '' : 'ghost'}" data-action="artPractice">Gemischt üben</button>` : '';
  if (done || !p) return `
    <div class="card">
      <h2>${p ? 'Paket für heute geschafft!' : 'Alle Pakete geschafft!'}</h2>
      ${p ? `<p class="small mute">Als Nächstes kommt: ${p.titel}.</p>` : ''}
      ${practice}
    </div>`;
  return `
    <div class="card">
      <span class="mute small">Paket ${ARTIKEL.indexOf(p) + 1} von ${ARTIKEL.length} · ${p.worte.length} Wörter</span>
      <h2>${p.titel}</h2>
      <button class="btn lemon-btn" data-action="artStart">Paket starten</button>
      ${practice}
    </div>`;
}

function artikel() {
  const st = state.progress.artikel, p = K.nextPack(st), known = K.learned(st).length;
  return `
    <div class="bar">${backBtn()}<span class="mute small">${known} von ${K.total()} geschafft</span></div>
    <h1>Der, die oder das?</h1>
    <p class="mute">${K.total()} Nomen, die man sicher können sollte. 20 pro Paket, etwa 4 Minuten.</p>
    ${p ? `<div class="card"><span class="mute small">Paket ${ARTIKEL.indexOf(p) + 1} von ${ARTIKEL.length} · ${p.worte.length} Wörter</span><h2>${p.titel}</h2><button class="btn lemon-btn" data-art="${p.id}">Paket starten</button></div>`
      : '<div class="card"><h2>Alle Pakete geschafft!</h2><p class="small mute">Sag Claude Bescheid, dann kommt die nächste Ladung.</p></div>'}
    ${known ? '<button class="btn ghost" data-action="artPractice">Gemischt üben</button>' : ''}
    <h2 style="margin-top:24px">Wörter nachschlagen</h2>
    <input class="search" id="synSearch" type="search" placeholder="Wort suchen, z.B. Vertrag" autocomplete="off" aria-label="Wort suchen">
    <div id="synList">${ARTIKEL.map(x => `
      <details class="card syngroup"><summary class="ghead"><b>${x.titel}</b><span class="small mute" style="white-space:nowrap">${K.isDone(st, x.id) ? '<span class="ok">geschafft</span>' : `${x.worte.length} Wörter`}</span>${ic('right', 'chev')}</summary>
        ${x.worte.map(w => `<details data-find="${`${w.art} ${w.w} ${w.sinn}`.toLowerCase()}"><summary>${w.art} <b>${w.w}</b>${w.sinn ? ` <span class="mute">(${w.sinn})</span>` : ''}</summary><p class="small">${w.satz}${w.merk ? `<br><span class="mute">${w.merk}</span>` : ''}</p></details>`).join('')}
        <button class="linkbtn" data-art="${x.id}">Dieses Paket üben ›</button>
      </details>`).join('')}</div>
    <p class="small mute" id="synNone" hidden>Das Wort ist noch nicht dabei. Sag Claude Bescheid, dann kommt es dazu.</p>`;
}

/* ---------- Eselsbrücken trainer ---------- */

function esel() {
  const st = state.progress.esel, p = E.nextPack(st), n = E.doneCount(st);
  return `
    <div class="bar">${backBtn()}<span class="mute small">${n} von ${ESEL.length} geschafft</span></div>
    <h1>Eselsbrücken</h1>
    <p class="mute">Erst Karten zum Merken, dann Aufgaben. So bleibt die Regel im Kopf.</p>
    ${p ? `<div class="card"><span class="mute small">Als Nächstes · ${p.bruecken.length} Eselsbrücken</span><h2>${p.titel}</h2><button class="btn lemon-btn" data-esel="${p.id}">Karten lernen</button></div>` : ''}
    ${n ? '<button class="btn ghost" data-action="eselPractice">Gemischt üben</button>' : ''}
    <h2 style="margin-top:24px">Alle Pakete</h2>
    <div class="card rows">${ESEL.map(x => `<button class="rowbtn" data-esel="${x.id}"><b>${x.titel}${E.isDone(st, x.id) ? ` <span class="ok">${ic('check')}<span class="vh">geschafft</span></span>` : ''}</b><span class="small mute">${x.bruecken.length} Eselsbrücken</span>${ic('right', 'chev')}</button>`).join('')}</div>`;
}

function karten() {
  const f = flash, x = f.queue[0];
  const isE = f.kind === 'esel';
  const back = backBtn('flashQuit');
  if (!x) return `
    <div class="bar">${back}<span></span></div>
    <h1>Alle ${f.total} gesehen!</h1>
    <p class="mute">Jetzt der Test: ${f.total} Fragen und ${f.total} ${isE ? 'Beispiele' : 'Sätze'}, etwa 3 Minuten.</p>
    <button class="btn lemon-btn" data-action="${isE ? 'eselTest' : 'synTest'}">Test starten</button>
    <button class="btn ghost" ${isE ? `data-esel="${f.pack}"` : 'data-action="flashStart"'}>Karten nochmal</button>`;
  return `
    <div class="bar">${back}<span class="mute small">${f.known} von ${f.total} gemerkt</span></div>
    ${qbar(f.known / f.total)}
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
  const back = backBtn('readQuit');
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
        <li><b>Zum Schluss</b> fasst du den Text in 1 Minute mündlich zusammen. Merk dir beim Lesen drei Punkte.</li>`}
      </ul></div>
    <button class="btn" data-action="${{ leise: 'readGo', laut: 'loudGo', scroll: 'scrollStart' }[l.mode]}">${{ leise: 'Start', laut: 'Laut vorlesen starten', scroll: 'Auto-Scroll starten' }[l.mode]}</button>`;
  }

  if (l.phase === 'laut') return `
    <div class="loudbar"><button class="icon-btn" data-action="readQuit">Abbrechen</button>
      <b><span id="talkClock">${l.laut.length}</span> s</b>${WAVE}</div>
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
      <ul class="links">${t.quellen.map(q => `<li><a href="${q.url}" target="_blank" rel="noopener">${q.name}</a></li>`).join('')}</ul></div>
    ${l.fromRound && state.current
      ? '<button class="btn lemon-btn" data-action="readToTalk">Weiter: Frage zum Text beantworten</button>'
      : '<button class="btn lemon-btn" data-action="readTalkNow">Jetzt die Frage zum Text beantworten</button><button class="btn ghost" data-action="readQuit">' + NAMES[prev()][1] + '</button>'}`;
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
    <div class="bar">${backBtn()}<span></span></div>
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
      <ul class="links"><li><a href="https://doi.org/10.1016/j.jml.2019.104047" target="_blank" rel="noopener">Brysbaert 2019, Journal of Memory and Language</a></li>
      <li><a href="https://doi.org/10.1167/iovs.11-8284" target="_blank" rel="noopener">Trauzettel-Klosinski und Dietz 2012, IReST</a></li></ul></div>`;
}

// 7-day average as a line. One measure per chart, so silent and aloud are never mixed up.
// One measure as a line. weniger: true = less is better, false = more is better, null = neither.
const cap = x => x[0].toUpperCase() + x.slice(1);
function lineChart(titel, { einheit, note = '', weniger = false, pts }) {
  if (!pts.length) return '';
  const de = v => String(v).replace('.', ',');
  const last = pts[pts.length - 1];
  if (pts.length < 2) return `<div class="curve"><b>${titel}: ${de(last.wert)}</b><p class="small mute">${note || `${cap(einheit)}.`} Die Kurve beginnt mit dem zweiten Tag.</p></div>`;
  const W = 320, H = 130, L = 34, RT = 44, TOP = 12, B = 22;
  const day = d => Date.parse(d) / 86400000;
  const vals = pts.map(p => p.wert), top = Math.max(...vals);
  // Small numbers (fillers per minute) need a fine scale that starts at zero, reading speeds a coarse one.
  const small = top <= 20;
  const lo = small ? 0 : Math.max(0, Math.floor((Math.min(...vals) - 10) / 20) * 20);
  const hi = small ? Math.max(2, Math.ceil(top / 2) * 2) : Math.ceil((top + 10) / 20) * 20;
  const x = p => L + (day(p.date) - day(pts[0].date)) / (day(last.date) - day(pts[0].date)) * (W - L - RT);
  const y = v => TOP + (hi - v) / (hi - lo) * (H - TOP - B);
  const dm = d => `${+d.slice(8)}.${+d.slice(5, 7)}.`;
  const diff = +(last.wert - pts[0].wert).toFixed(1);
  const good = weniger === null || !diff ? '' : (diff < 0) === weniger ? ' <b class="ok">Besser ✓</b>' : '';
  return `<div class="curve"><b>${titel}</b>
    <p class="small mute" aria-live="polite">${note || `${cap(einheit)}.`} ${diff === 0 ? 'Gleich wie' : `${de(Math.abs(diff))} ${diff > 0 ? 'mehr' : 'weniger'} als`} am ${dm(pts[0].date)}${good}</p>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titel}: ${pts.map(p => `${dm(p.date)} ${de(p.wert)}`).join(', ')}">
      ${[lo, (lo + hi) / 2, hi].map(v => `<line x1="${L}" x2="${W - RT}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <polyline points="${pts.map(p => `${x(p).toFixed(1)},${y(p.wert).toFixed(1)}`).join(' ')}"/>
      <circle class="dotp" cx="${x(last)}" cy="${y(last.wert)}" r="5"/>
      <text class="val" x="${x(last) + 9}" y="${y(last.wert) + 5}">${de(last.wert)}</text>
      <text x="${L}" y="${H - 4}">${dm(pts[0].date)}</text><text x="${W - RT}" y="${H - 4}" text-anchor="end">${dm(last.date)}</text>
      ${pts.map((p, i) => {
        const a = i ? (x(pts[i - 1]) + x(p)) / 2 : 0, b = i < pts.length - 1 ? (x(p) + x(pts[i + 1])) / 2 : W;
        return `<rect x="${a}" y="0" width="${b - a}" height="${H}" fill="transparent" data-pt="${dm(p.date)}: ${de(p.wert)} ${einheit}"/>`;
      }).join('')}
    </svg></div>`;
}

function curveCard() {
  const rd = readingState(), einheit = 'Wörter pro Minute';
  const leise = lineChart('Leise', { einheit, note: 'Tempo mal Trefferquote.', pts: R.curve(rd.runs, today()) });
  const laut = lineChart('Laut', { einheit, note: 'Richtig gelesene Wörter pro Minute.', pts: R.curve(rd.laut || [], today(), 'cwpm') });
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
  const left = b?.id === 'autoscroll' ? b.minutes * 60 - (b.seconds || 0) - (Date.now() - state.current.blockStartedAt) / 1000 : 180;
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
  el.animate([{ background: '#FFBA00', transform: 'scale(1.35)' }, { background: 'transparent', transform: 'none' }], 450);
}

function finishRead() {
  const l = lese;
  const right = l.qs.filter((q, i) => l.answers[i] === q.a).length;
  // Under 100 words left after reading aloud: too short to measure a tempo.
  const res = l.words < 100 ? { ...R.result(0, 0, right, l.qs.length), words: l.words } : R.result(l.words, l.seconds, right, l.qs.length);
  const run = { id: l.text.id, thema: l.text.thema, date: today(), teile: l.k, ...res };
  commit({ ...state, progress: { ...state.progress, reading: R.recordRead(state.progress.reading, run) } });
  if (!res.skim) commit({ ...state, progress: T.markDay(state.progress, today(), 'lesen') });
  l.result = res; l.phase = 'result';
  render(); window.scrollTo(0, 0);
  autoSync();
}

/* ---------- speaking challenge ---------- */

// Recording side effects live here; the measuring is in speak.js.
let starting = false;
let audio = null; // { stream, ctx, analyser, timer, mr, chunks, rec, recWanted, restarts, finalText, lastInterim }

const sitName = sit => SITUATIONS[sit] || 'Zum gelesenen Text';

// After a reading check today, the speaking challenge summarizes that text.
function todayTalkTopic() {
  const read = R.readToday(state.progress.reading, [...LANG, ...TEXTE], today());
  return read
    ? { id: `sum-${read.id}`, sit: 'lesen', begriffe: read.begriffe, titel: read.titel, format: 'mat', text: LESEFRAGEN[read.id],
        hilfe: ['Warum ist das Thema wichtig?', 'Was sagt der Text? Das Wichtigste in einem Satz.', 'Wie funktioniert es? Ein Beispiel aus dem Text.', 'Was machst du jetzt damit?'] }
    : speakTopic(dayIndex(today()));
}

function talkCard() {
  const t = todayTalkTopic();
  return `
    <div class="card">
      <span class="mute small">Heutiges Thema · ${sitName(t.sit)}</span>
      <h2>${t.text}</h2>
      <p class="small mute">Format: ${FORMATE[t.format].name} (${FORMATE[t.format].schritte.map(x => x[0]).join(' ')})</p>
      <button class="btn lemon-btn" data-action="talkStart">Sprech-Challenge starten</button>
    </div>`;
}

// One recording. A summary has two of them (talk.tries keeps the results).
const freshTake = () => ({ phase: 'intro', ahm: 0, heard: false, text: '', frames: [], srError: null, audioUrl: null, audioBlob: null, gram: null, result: null, haken: [false, false, false, false], selbst: false, faden: null });

function newTalk(fromRound, bossTopic = null, length = null) {
  const sp = state.progress.speak || P.emptySpeak();
  const topic = bossTopic || todayTalkTopic();
  return {
    fromRound, boss: !!bossTopic, skip: 0, topic, format: topic.format,
    length: length || P.topLength(sp), worte: ['', '', '', ''], mehr: false,
    tries: [], ...freshTake(),
  };
}
function startTalk(...how) { talk = newTalk(...how); show('sprechen'); }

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
    let levels = [];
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
      levels = [Math.max(.1, Math.min(1, rms * 6)), ...levels].slice(0, 5);
      document.querySelectorAll('#wave i').forEach((bar, i) => { bar.style.transform = `scaleY(${levels[Math.abs(i - 4)] ?? .1})`; });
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
    const blob = new Blob(a.chunks, { type: a.mr.mimeType || 'audio/mp4' });
    o.audioBlob = blob;   // for the grammar check
    o.audioUrl = URL.createObjectURL(blob);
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
  flushPractice();
  const sum = P.summarize({ seconds: talk.seconds, frames: talk.frames, text: talk.text, ahm: talk.ahm });
  const used = talk.topic.begriffe ? P.termsUsed(talk.text, talk.topic.begriffe) : null;
  const run = { ...sum, ...(used ? { terms: used.length, versuch: talk.tries.length + 1 } : {}), heard: talk.heard, date: today(), length: talk.length, topic: talk.topic.id || 'boss', sr: talk.srError || (sum.transcript ? 'ok' : 'leer') };
  const r = P.recordRun(state.progress.speak, run);
  commit({ ...state, progress: { ...state.progress, speak: r.speak } });
  // A recording that was cut off right away does not tick the step for today.
  if (run.seconds >= 20) commit({ ...state, progress: T.markDay(state.progress, today(), 'sprechen') });
  talk.result = { ...run, used, newBest: r.newBest, hilfe: hilfeStufe(talk) };
  talk.tries.push(talk.result);
  talk.phase = 'result';
  render(); window.scrollTo(0, 0);
  autoSync();
  if (run.seconds >= 20 && O.signedIn(konto)) checkTalk(talk);
}

/* ---------- grammar of a talk ---------- */
// The recording goes to the server (supabase/functions/grammatik): Gemini writes down exactly what
// was said and finds the grammar errors. Each checked talk counts into progress.grammatik.
// This is the only place that sends a recording away, so the consent is checked here.
const fuerKi = t => ({ frage: t.topic.text, schritte: schritte(t.topic, t.format).map(([name, hint]) => t.format === 'drei' ? hint : `${name} ${hint}`) });

async function checkTalk(t) {
  if (!O.kiFrei(konto) || !GR.kiErlaubt(state.settings)) return;
  if (!t.audioBlob || t.gram?.loading) return;
  t.gram = { loading: true };
  if (talk === t && screen === 'sprechen') render();
  const r = await O.checkGrammar(box, t.audioBlob, fetch, s => { t.gram = { loading: s }; if (talk === t && screen === 'sprechen') render(); }, fuerKi(t));
  if (!r.ok) t.gram = { error: r.error };
  else {
    t.gram = { transkript: r.transkript, fehler: r.fehler, faden: r.faden };
    // The AI ticks first. What the person ticked by hand stays.
    if (r.faden && !t.faden && !t.selbst) t.haken = r.faden.schritte.map(s => s.status === 'da' || s.status === 'kurz');
    commit({ ...state, progress: { ...state.progress, grammatik: GR.recordCheck(state.progress.grammatik, { date: today(), topic: t.topic.id || 'boss', transkript: r.transkript, fehler: r.fehler }) } });
    autoSync();
  }
  if (talk === t && screen === 'sprechen') render();
  if (r.ok && r.fehler.length) await buildExercises(t);
}

// Second step for new errors: the server looks at them again, false alarms disappear, and the
// real ones bring sentences to practise. Also reachable by button for errors from before.
let ueb = {};
async function buildExercises(t) {
  if (ueb.loading || !O.kiFrei(konto) || !GR.kiErlaubt(state.settings)) return;
  ueb = { loading: true };
  const show = () => { if (screen === 'grammatik' || (t && talk === t && screen === 'sprechen')) render(); };
  show();
  // Two rounds at most per tap, the free daily limit is small.
  for (let i = 0; i < 2; i++) {
    const list = GR.openErrors(state.progress.grammatik).slice(0, GR.PER_REQUEST);
    if (!list.length) break;
    const r = await O.fetchExercises(box, list);
    if (!r.ok) { ueb = { error: r.error }; show(); return; }
    commit({ ...state, progress: { ...state.progress, grammatik: GR.applyExercises(state.progress.grammatik, list, r.liste) } });
    if (t?.gram?.fehler) t.gram = { ...t.gram, fehler: t.gram.fehler.filter(f => !list.some((x, k) => r.liste[k]?.echt === false && x.falsch === f.falsch && x.richtig === f.richtig)) };
  }
  ueb = {};
  autoSync(); show();
}

// Button or status line for the exercises, on the error page and under a checked talk.
function uebCard(main) {
  const n = GR.ownDrill(state.progress.grammatik).length, open = GR.openErrors(state.progress.grammatik).length;
  const btn = `btn ${main ? '' : 'ghost'}`;
  if (ueb.loading) return '<p class="small mute">Prüfe die Fehler ein zweites Mal und schreibe Übungen dazu ...</p>';
  return `${n ? `<button class="${btn}" data-action="gramUeben">Daraus üben (${nPl(n, 'Satz', 'Sätze')})</button>` : ''}
    ${ueb.error ? `<p class="small">Übungen: ${O.esc(ueb.error)}</p>` : ''}
    ${open && O.kiFrei(konto) && GR.kiErlaubt(state.settings) ? `<button class="${n ? 'linkbtn' : btn}" data-action="gramHolen">${n ? 'Neue Übungen holen ›' : 'Übungen daraus machen'}</button>` : ''}`;
}

const setKi = v => { commit({ ...state, settings: { ...state.settings, ki: v } }); autoSync(); };

const topicTitle = id => TOPICS.find(x => x.id === id)?.title || id;

function gramCard(t) {
  if (!O.kiFrei(konto)) return '';
  const g = t.gram;
  if (!g && t.audioBlob && GR.kiOffen(state.settings)) return `<div class="card"><h2>Soll eine KI deine Grammatik prüfen?</h2>${KI_TEXT}
    <button class="btn" data-action="kiJa">Ja, prüfen</button>
    <button class="btn ghost" data-action="kiNein">Nein, nicht senden</button></div>`;
  if (!g && !GR.kiErlaubt(state.settings)) return t.audioBlob ? '<div class="card"><p class="small mute">Die KI-Prüfung ist aus. Deine Aufnahme wurde nicht an die KI geschickt.</p><button class="linkbtn" data-action="kiFragen">Doch prüfen ›</button></div>' : '';
  if (!g) return t.audioBlob ? '<button class="btn ghost" data-action="talkGram">Grammatik prüfen</button>' : '';
  if (g.loading) return `<div class="card"><b class="small">Grammatik</b><p class="small mute">${g.loading === 'pruefen' ? 'Schritt 2 von 2: Fehler suchen ...' : 'Schritt 1 von 2: Aufnahme abschreiben ...'}</p></div>`;
  if (g.error) return `<div class="card"><b class="small">Grammatik</b><p class="small">${O.esc(g.error)}</p><button class="btn ghost" data-action="talkGram">Nochmal prüfen</button></div>`;
  return `<div class="card"><b class="small">Grammatik: ${g.fehler.length ? nPl(g.fehler.length, 'Fehler', 'Fehler') : 'keine Fehler gefunden'}</b>
    ${g.fehler.map(f => `<div class="gfehler">
      <p><s>${O.esc(f.falsch)}</s> → <b>${O.esc(f.richtig)}</b></p>
      <p class="small">${O.esc(f.erklaerung)}</p>
      <button class="linkbtn" data-topic="${f.thema}">${O.esc(topicTitle(f.thema))} ›</button></div>`).join('')}
    <details><summary class="linkbtn">So hat die App dich verstanden</summary><p class="small">${GR.markText(g.transkript, g.fehler, O.esc)}</p></details>
    ${uebCard(false)}
    <button class="linkbtn" data-action="gramOpen">Deine häufigsten Fehler ›</button></div>`;
}

function grammatik() {
  const s = GR.stats(state.progress.grammatik, today());
  return `
    <div class="bar">${backBtn()}<span></span></div>
    <h1>Deine häufigsten Fehler</h1>
    <p class="mute">${s.runs ? `Aus ${nPl(s.runs, 'Aufnahme', 'Aufnahmen')} der letzten 30 Tage: ${nPl(s.fehler, 'Fehler', 'Fehler')}${s.per100 !== null ? `, ${dez(s.per100)} pro 100 Wörter` : ''}.` : 'Noch keine geprüfte Aufnahme. Nach der nächsten Sprech-Challenge siehst du hier, welche Fehler du am häufigsten machst.'}</p>
    ${uebCard(true)}
    ${s.themen.map((x, i) => `
      <button class="card cardbtn" data-topic="${x.thema}" style="margin:10px 0">
        ${i === 0 ? '<span class="tag">zuerst üben</span>' : ''}
        <h2 style="margin:4px 0 0">${O.esc(topicTitle(x.thema))}</h2>
        <span class="small mute">${nPl(x.n, 'Fehler', 'Fehler')} · zuletzt: <s>${O.esc(x.beispiel.falsch)}</s> → ${O.esc(x.beispiel.richtig)}</span>
        ${ic('right', 'chev')}
      </button>`).join('')}`;
}

const dez = v => String(v).replace('.', ',');
// Zero without listening back is no result, so it is shown as unknown.
const ahmText = r => r.heard || r.ahm ? r.ahm : '?';

// Result of a summary: numbers of this try, after the second try the comparison with the first.
function summaryResult(t, r, back) {
  const second = t.tries.length === 2, [a, b] = t.tries;
  const rows = second ? P.compareRuns(a, b) : [];
  const better = rows.filter(x => x.better > 0).length;
  const fill = Object.entries(r.fillers).map(([w, n]) => `${w} ${n}×`).join(', ');
  return `
    <div class="bar">${back}<span class="tag">Versuch ${t.tries.length} von 2</span></div>
    <h1>${!second ? 'Erster Versuch geschafft.' : better ? `In ${better} ${better === 1 ? 'Punkt' : 'Punkten'} besser!` : 'Beide Versuche geschafft.'}</h1>
    ${fadenErgebnis(t)}
    ${second ? `<div class="card"><h2>Vergleich</h2><table class="gtable"><thead><tr><th></th><th>1.</th><th>2.</th><th></th></tr></thead><tbody>
      ${rows.map(x => `<tr><td>${x.label}</td><td>${dez(x.a)}${x.unit}</td><td><b>${dez(x.b)}${x.unit}</b></td><td>${x.better > 0 ? '<span class="ok">besser</span>' : x.better < 0 ? '<span class="mute">schwächer</span>' : '<span class="mute">gleich</span>'}</td></tr>`).join('')}</tbody></table></div>` : `
    <div class="card"><div class="statgrid">
      <div><b>${r.spoken} s</b><span>gesprochen von ${r.seconds} s</span></div>
      <div><b>${r.pauses}</b><span>Pausen, zusammen ${dez(r.pauseSec)} s</span></div>
      <div><b>${dez(r.longestPause)} s</b><span>längste Pause</span></div>
      <div><b>${r.transcript ? r.fillerTotal - r.ahm : '?'}</b><span>Füllwörter</span></div>
      <div><b>${ahmText(r)}</b><span>ähm (getippt)</span></div>
      <div><b>${r.wpm || '?'}</b><span>Wörter pro Minute</span></div>
    </div></div>
    ${t.gram?.faden?.tipp ? '' : `<div class="card tipcard"><b class="small">Beim zweiten Versuch</b><p>${P.nextFocus(r, t.length)}</p></div>`}
    <button class="btn lemon-btn" data-action="talkAgain">Zweiter Versuch</button>`}
    ${r.transcript ? `<div class="card">
      <b class="small">Füllwörter</b><p>${fill || 'Keine erkannt.'}</p>
      ${r.fillers.also || r.fillers.genau ? '<p class="small mute">"Also" und "genau" zählen immer mit, auch wenn sie mal richtig passen.</p>' : ''}
      <b class="small">Begriffe aus dem Text: ${r.used.length} von ${t.topic.begriffe.length}</b>
      <div class="terms">${t.topic.begriffe.map(x => `<span class="term ${r.used.includes(x.wort) ? 'on' : ''}">${r.used.includes(x.wort) ? '✓ ' : ''}${x.wort}</span>`).join('')}</div>
      <details><summary class="linkbtn">Mitschrift ansehen</summary><p class="small">${t.text.replace(/</g, '&lt;')}</p></details></div>`
    : `<div class="card"><p class="small mute">Keine Mitschrift (${r.sr}). Füllwörter und Begriffe fehlen deshalb, die Pausen sind trotzdem gemessen.</p></div>`}
    ${gramCard(t)}
    ${second ? `<button class="btn" data-action="talkQuit">${t.fromRound && state.current ? 'Zurück zur Runde' : 'Fertig'}</button><button class="btn ghost" data-action="talkAgain">Noch zwei Versuche</button>`
      : `<button class="btn ghost" data-action="talkQuit">${t.fromRound && state.current ? 'Zurück zur Runde' : 'Für heute reicht es'}</button>`}`;
}

/* ---------- preparation, help while speaking, steps afterwards ---------- */
const hilfeStufe = t => t.mehr ? 1 : P.stufe(state.progress.speak, t.format);
const STUFE_TEXT = ['', 'die Fragen und deine Stichworte', 'nur deine Stichworte', 'nur die große Frage'];

// Counts down without drawing the page again, so the keyboard stays open.
let prepTimer = null;
function prepTick() {
  clearInterval(prepTimer);
  const t = talk;
  prepTimer = setInterval(() => {
    if (talk !== t || t.phase !== 'prep' || screen !== 'sprechen') { clearInterval(prepTimer); return; }
    const left = Math.max(0, Math.ceil((t.prepEnd - Date.now()) / 1000));
    const el = document.getElementById('prepClock');
    if (el) el.textContent = left ? `${left} s` : 'Zeit um, leg los';
    if (!left) clearInterval(prepTimer);
  }, 250);
}

function prepScreen(t) {
  return `
    <div class="bar"><button class="icon-btn" data-action="prepBack">‹ Zurück</button></div>
    <div class="prepuhr"><span class="tag" id="prepClock">${Math.max(0, Math.ceil((t.prepEnd - Date.now()) / 1000))} s</span></div>
    <h1 class="frage">${t.topic.text}</h1>
    <p class="mute small">Schreib zu jedem Schritt ein Stichwort. Du siehst es beim Sprechen.</p>
    <div class="card">${schritte(t.topic, t.format).map(([name, hint], i) => `
      <label class="wort" for="wort${i}">${t.format === 'drei' ? '' : `<small>${name}</small>`}<b>${hint}</b></label>
      <input class="search" id="wort${i}" data-wort="${i}" maxlength="40" autocomplete="off" enterkeyhint="${i < 3 ? 'next' : 'done'}" value="${O.esc(t.worte[i])}" placeholder="Stichwort">`).join('')}</div>
    <button class="btn" data-action="talkRec">Aufnahme starten</button>`;
}

// What stands under the question while speaking.
function spickzettel(t) {
  const st = hilfeStufe(t);
  if (st === 3) return '';
  return `<ol class="schritte kurz">${schritte(t.topic, t.format).map(([name, hint], i) => {
    const wort = O.esc(t.worte[i].trim()), klein = t.format === 'drei' ? '' : name;
    const [oben, gross] = st === 2 ? ['', wort || klein || hint] : wort ? [hint, wort] : [klein, hint];
    return `<li>${oben ? `<small>${oben}</small>` : ''}<b>${gross}</b></li>`;
  }).join('')}</ol>`;
}

const hilfeText = t => {
  const own = P.stufe(state.progress.speak, t.format);
  return `<p class="small mute">Hilfe beim Sprechen, Stufe ${own} von ${P.STUFEN}: Du siehst ${STUFE_TEXT[hilfeStufe(t)]}.</p>
    ${own > 1 ? `<button class="linkbtn" data-action="talkMehr">${t.mehr ? 'Wieder weniger Hilfe' : 'Diesmal mehr Hilfe'}</button>` : ''}`;
};

const laengen = t => `<div class="times" role="group" aria-label="Länge wählen">
  ${P.LENGTHS.map(l => {
    const open = t.boss || P.availableLengths(state.progress.speak).includes(l);
    return `<button class="time" ${open ? `data-len="${l}"` : 'disabled'} aria-pressed="${l === t.length}">${open ? l : ic('lock')}<small>Sek</small></button>`;
  }).join('')}</div>`;

const startKnoepfe = `<button class="btn" data-action="talkPrep">Vorbereiten, 1 Minute</button>
    <button class="btn ghost" data-action="talkRec">Direkt aufnehmen</button>`;

const fehlt = (t, haken) => { const i = haken.findIndex(x => !x); return i < 0 ? '' : schritte(t.topic, t.format)[i][1]; };

const KI_STATUS = { da: 'da', kurz: 'nur kurz', fehlt: 'fehlt', unklar: 'nicht sicher' };

// After the recording: tick what was said. It decides about help and length.
function fadenErgebnis(t) {
  if (t.result.seconds < 20) return '';
  const f = t.faden, namen = schritte(t.topic, t.format), ki = t.gram?.faden;
  const beleg = i => { const s = ki?.schritte[i]; return s ? `<small class="beleg"><em class="${s.status}">${KI_STATUS[s.status]}</em>${s.beleg ? ` „${O.esc(s.beleg)}“` : ''}</small>` : ''; };
  const tipp = ki?.tipp ? `<p class="small"><b>Tipp:</b> ${O.esc(ki.tipp)}</p>` : '';
  if (f) return `<div class="card ${f.stufeNeu || f.unlockedNow ? 'deep' : ''}">
    <h2>${f.alle ? 'Alle vier Schritte sind da!' : `${t.haken.filter(Boolean).length} von 4 Schritten`}</h2>
    ${f.unlockedNow ? `<p><b class="lemon">Neue Länge frei: ${f.unlockedNow} Sekunden</b></p>` : ''}
    ${f.stufeNeu ? `<p><b class="lemon">Hilfe-Stufe ${f.stufeNeu}:</b> Bei ${FORMATE[t.format].name} siehst du jetzt ${STUFE_TEXT[f.stufeNeu]}.</p>` : ''}
    ${f.alle ? (f.stufeNeu || f.unlockedNow ? '' : `<p class="small mute">${P.stufe(state.progress.speak, t.format) < P.STUFEN ? 'Stark. Noch einmal so, dann wird die Hilfe weniger.' : 'Stark. Du brauchst keine Hilfe mehr.'}</p>`) : `<p class="small">Beim nächsten Mal nicht vergessen: <b>${fehlt(t, t.haken)}</b></p>`}
    ${tipp}${ki ? `<details><summary class="linkbtn">Was die KI gehört hat</summary>${namen.map(([name, hint], i) => `<p class="small"><b>${t.format === 'drei' ? hint : name}</b>${beleg(i)}</p>`).join('')}</details>` : ''}</div>`;
  return `<div class="card"><h2>Welche Schritte hast du gesagt?</h2>
    <p class="small mute" role="status">${ki ? 'Die KI hat vorgehakt. Stimmt etwas nicht, tipp es an.' : t.gram?.loading ? 'Die KI hört gerade zu und hakt gleich für dich vor ...' : 'Sei ehrlich zu dir. Tipp an, was wirklich da war.'}</p>
    ${namen.map(([name, hint], i) => `<button class="haken" role="checkbox" aria-checked="${t.haken[i]}" data-haken="${i}"><i aria-hidden="true">${t.haken[i] ? '✓' : ''}</i><span>${t.format === 'drei' ? '' : `<small>${name}</small>`}<b>${hint}</b>${beleg(i)}</span></button>`).join('')}
    ${tipp}
    <button class="btn" data-action="fadenSave">${ki ? 'Stimmt, speichern' : 'Speichern'}</button></div>`;
}

// The question with the steps of its format, before the recording.
function fadenCard(t, extra = '') {
  const f = FORMATE[t.format];
  return `
    <div class="card"><h2>${t.topic.text}</h2>
      <p class="small mute">So baust du die Antwort auf: <b>${f.name}</b></p>
      <ol class="schritte">${schritte(t.topic, t.format).map(([name, hint]) => `<li><b>${name}</b><span>${hint}</span></li>`).join('')}</ol>
      ${t.topic.tip ? `<p class="small mute">Tipp: ${t.topic.tip}</p>` : ''}
      <details><summary class="linkbtn">Anderes Format wählen</summary><div class="formate" role="group" aria-label="Format wählen">
        ${Object.entries(FORMATE).map(([id, x]) => `<button class="time" data-format="${id}" aria-pressed="${id === t.format}">${x.name}<small>${x.wann}</small></button>`).join('')}</div></details>
      ${hilfeText(t)}
      ${extra}</div>`;
}

function sprechen() {
  const t = talk;
  const back = backBtn('talkQuit');
  const sp = state.progress.speak || P.emptySpeak();

  const sum = !!t.topic.begriffe, versuch = t.tries.length + (t.phase === 'result' ? 0 : 1);
  if (t.phase === 'intro' && sum) return `
    <div class="bar">${back}<span class="tag">Versuch ${versuch} von 2</span></div>
    <h1>${versuch === 1 ? 'Deine Frage zum Text' : 'Und jetzt nochmal'}</h1>
    <p class="mute small">Gelesen: ${t.topic.titel}</p>
    ${fadenCard(t)}
    ${versuch === 2 ? `<div class="card tipcard"><b class="small">Darauf achtest du jetzt</b><p>${t.kiTipp ? O.esc(t.kiTipp) : t.fehlte ? `Sag diesmal auch: ${t.fehlte}` : P.nextFocus(t.tries[0], t.length)}</p></div>` : ''}
    <div class="card"><b class="small">Bau zwei oder drei davon ein</b>
      <div class="terms">${t.topic.begriffe.map(b => `<span class="term ${t.tries[0]?.used.includes(b.wort) ? 'on' : ''}">${t.tries[0]?.used.includes(b.wort) ? '✓ ' : ''}${b.wort}</span>`).join('')}</div></div>
    ${versuch === 1 ? laengen(t) + startKnoepfe : `<button class="btn" data-action="talkRec">Zweiten Versuch starten</button>
    <button class="btn ghost" data-action="talkPrep">Stichworte ändern</button>`}
    ${versuch === 1 ? '<button class="linkbtn" data-action="talkOther">Lieber ein freies Thema ›</button>' : ''}`;

  if (t.phase === 'intro') return `
    <div class="bar">${back}<span class="mute small">${t.boss ? 'Boss: Sprech-Teil' : sitName(t.topic.sit)}</span></div>
    <h1>Sprech-Challenge</h1>
    ${fadenCard(t, t.boss ? '' : '<button class="linkbtn" data-action="talkOther">Andere Frage</button>')}
    ${laengen(t)}
    <p class="small mute" style="text-align:center">Die nächste Länge wird frei, wenn du zweimal alle vier Schritte sagst.</p>
    <div class="card tipcard"><b class="small">So geht's</b>
      <ul class="bridges">
        <li><b>Sprechen:</b> Die App nimmt auf und misst Pausen und Tempo.</li>
        <li><b>Anhören:</b> Du tippst bei jedem "äh" oder "ähm".</li>
        <li><b>Ziel:</b> Lieber eine kurze Pause als ein ähm. Eine Pause wirkt souverän.</li>
      </ul></div>
    ${startKnoepfe}`;

  if (t.phase === 'prep') return prepScreen(t);

  if (t.phase === 'rec') return `
    <div class="bar">${back}<span class="tag">Aufnahme</span></div>
    <h1 class="frage">${t.topic.text}</h1>
    ${spickzettel(t)}
    <div class="talkclock klein"><b id="talkClock">${t.length}</b><small>Sekunden</small></div>
    ${WAVE}
    <p class="live" id="live">${t.srError ? '' : 'Mitschrift startet, sobald du sprichst...'}</p>
    <button class="btn dark" data-action="talkStop">Fertig</button>`;

  if (t.phase === 'listen') return `
    <div class="bar">${back}<span class="tag">${sum ? `Versuch ${versuch}: ` : ''}Anhören</span></div>
    <h1>Hör dich an</h1>
    <p class="mute">Tipp bei jedem "äh" oder "ähm" auf den großen Knopf. Das trainiert dein Ohr.</p>
    <audio controls playsinline src="${t.audioUrl}" style="width:100%;margin:12px 0"></audio>
    <button class="ahmbtn" data-action="ahm">ähm <b id="ahmCount">${t.ahm}</b></button>
    <div class="row" style="margin-top:12px">
      <button class="btn ghost" data-action="ahmUndo">−1</button>
      <button class="btn" data-action="talkDone">Auswerten</button>
    </div>`;

  const r = t.result;
  if (sum) return summaryResult(t, r, back);
  const fill = Object.entries(r.fillers).map(([w, n]) => `${w} ${n}×`).join(', ');
  const best = sp.best[r.length];
  return `
    <div class="bar"><span></span></div>
    <h1>${r.fpm <= P.GOOD_FPM ? 'Souverän!' : 'Gut gemacht.'}</h1>
    <p class="mute">${r.seconds} Sekunden gesprochen.</p>
    ${fadenErgebnis(t)}
    ${r.newBest ? '<div class="card deep"><b class="lemon">Neuer Bestwert!</b></div>' : ''}
    <div class="card">
      <div class="statgrid">
        <div><b>${dez(r.fpm)}</b><span>Füllwörter pro Minute</span></div>
        <div><b>${ahmText(r)}</b><span>ähm (getippt)</span></div>
        <div><b>${r.pauses}</b><span>Pausen, zusammen ${dez(r.pauseSec)} s</span></div>
        <div><b>${dez(r.longestPause)} s</b><span>längste Pause</span></div>
        <div><b>${r.wpm || '?'}</b><span>Wörter pro Minute</span></div>
        <div><b>${r.spoken} s</b><span>wirklich gesprochen</span></div>
      </div>
      ${fill ? `<p class="small">Füllwörter erkannt: <b>${fill}</b></p>` : r.transcript ? '<p class="small">Keine Wort-Füllwörter erkannt.</p>' : ''}
      ${best ? `<p class="small mute">Bestwert bei ${r.length} s: ${best.fpm} pro Minute.</p>` : ''}
    </div>
    ${r.transcript ? `<div class="card"><b class="small">Mitschrift</b><p class="small">${t.text}</p></div>`
      : `<div class="card"><p class="small mute">Keine Mitschrift (${r.sr}). Wörter und Wort-Füllwörter fehlen deshalb. Pausen und ähm sind trotzdem gemessen. Läuft die App über das Home-Bildschirm-Symbol?</p></div>`}
    ${gramCard(t)}
    <p class="small mute">Pausen sind gut, solange sie bewusst sind. Viele Pausen über 1,5 s heißen meist: Satz nicht zu Ende gedacht.</p>
    <button class="btn ghost" data-action="talkAgain">Nochmal</button>
    <button class="btn" data-action="talkQuit">${NAMES[prev()][1]}</button>`;
}
/* ---------- explanations ---------- */

// Item ids look like "w2-3-7": world, level, number.
function itemTopic(it) {
  if (!it.id) return null;
  if (it.id.startsWith('gram-')) return TOPICS.some(t => t.id === it.thema) ? it.thema : null;
  if (it.id.startsWith('esel-')) return E.topicOf(it.id);
  if (it.id.startsWith('art-')) return null;
  const key = D.levelOf(it.id);
  if (!key) return null;
  const [wid, lv] = key.split('-');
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
    <div class="bar">${backBtn()}<span></span></div>
    <h1>Erklärungen</h1>
    <p class="mute">Wie Deutsch funktioniert, einfach erklärt. Mit Eselsbrücken, die du dir merken kannst.</p>
    <button class="btn lemon-btn" data-go="esel">Eselsbrücken üben</button>
    ${groups.map(w => `
      <h2 style="margin-top:22px">${w.name}</h2>
      <div class="card rows">${TOPICS.filter(t => t.world === w.id).map(t => `
        <button class="rowbtn" data-topic="${t.id}"><b>${t.title}</b><span class="small mute">${t.short}</span>${ic('right', 'chev')}</button>`).join('')}</div>`).join('')}`;
}

function thema() {
  const t = TOPICS.find(x => x.id === topicId);
  return `
    <div class="bar">${backBtn()}<span class="mute small">${[...G.WORLDS, SPELLING].find(w => w.id === t.world).name}</span></div>
    <h1>${t.title}</h1>
    <div class="card explain">${t.what}</div>
    <div class="card tipcard"><b class="small">Eselsbrücken</b>
      <ul class="bridges">${t.bridges.map(b => `<li>${b}</li>`).join('')}</ul>
      ${prev() === 'ueben' ? '' : E.packsFor(t.id).map((p, i) => `<button class="btn ${i ? 'ghost' : ''}" data-esel="${p.id}">Üben: ${p.titel}</button>`).join('')}</div>
    <div class="card"><b class="small">Beispiele</b>
      <ul class="bridges">${t.examples.map(x => `<li>${x}</li>`).join('')}</ul></div>
    ${t.traps ? `<div class="card"><b class="small">Achtung, Falle</b><p>${t.traps}</p></div>` : ''}
    ${t.src ? `<p class="small mute">Quellen: ${t.src.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.name}</a>`).join(' · ')}</p>` : ''}
    <button class="btn ghost" data-action="back">${NAMES[prev()][1]}</button>`;
}

/* ---------- running block timer ---------- */
function startTicker() {
  const update = () => {
    const c = state.current; if (!c) return;
    const b = c.blocks[c.index];
    const total = b.minutes * 60;
    const elapsed = (b.seconds || 0) + (Date.now() - c.blockStartedAt) / 1000;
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
      if (btn && btn.textContent !== 'Weiter') { btn.textContent = 'Weiter'; btn.classList.remove('ghost'); }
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
  if (li === 'boss') {
    if (G.bossState(state.progress, +wi) === 'locked') { toast('Erst alle Level dieser Welt schaffen.'); return; }
    startDrill('boss', +wi, null, false);
    return;
  }
  if (G.levelState(state.progress, +wi, +li) === 'locked') { toast('Gesperrt: erst das Level davor schaffen.'); return; }
  startDrill('level', +wi, +li, false);
}

const actions = {
  drillResume() { const open = D.loadDrill(); if (open) resumeDrill(open, false); else render(); },
  weakTop() { const w = weakSpots()[0]; if (w) startDrill('schwach', w.key, null, !!state.current); else toast('Gerade keine offenen Fehler.'); },
  weakOpen() { show('schwach'); },
  playNextHome() { const n = G.nextStep(state.progress); if (n) { startDrill(n.type, n.wi, n.li ?? null, false); } },
  placement() { startDrill('test', null, null, false); },
  talkStart() { startTalk(!!state.current); },
  bossTalk() { const wid = G.WORLDS[drill.wi].id; startTalk(drill.fromRound && !!state.current, BOSS_THEMEN[wid], 60); },
  talkOther() { talk.skip++; talk.topic = speakTopic(dayIndex(today()), talk.skip); talk.format = talk.topic.format; talk.worte = ['', '', '', '']; render(); },
  talkPrep() { talk.phase = 'prep'; talk.prepEnd = Date.now() + P.PREP_SECONDS * 1000; render(); window.scrollTo(0, 0); prepTick(); },
  prepBack() { talk.phase = 'intro'; render(); window.scrollTo(0, 0); },
  talkMehr() { talk.mehr = !talk.mehr; render(); },
  fadenSave() {
    const r = P.recordSteps(state.progress.speak, { format: talk.format, length: talk.length, seconds: talk.result.seconds, hilfe: talk.result.hilfe, done: talk.haken });
    commit({ ...state, progress: { ...state.progress, speak: r.speak } });
    talk.faden = r; render(); autoSync();
  },
  talkRec() { startAudio(talk, { screen: 'sprechen', onStart: () => { talk.phase = 'rec'; }, onReady: () => { talk.phase = 'listen'; render(); } }); },
  talkStop() { stopAudio(false); },
  ahm(n = 1) { talk.ahm = Math.max(0, talk.ahm + n); const el = document.getElementById('ahmCount'); if (el) el.textContent = talk.ahm; },
  ahmUndo() { actions.ahm(-1); },
  talkDone() { finishTalk(); },
  talkGram() { checkTalk(talk); },
  kiJa() { setKi(true); checkTalk(talk); },
  kiNein() { setKi(false); render(); },
  kiFragen() { setKi(null); render(); },
  kiSchalter() { setKi(!GR.kiErlaubt(state.settings)); toast(GR.kiErlaubt(state.settings) ? 'KI-Prüfung ist an' : 'KI-Prüfung ist aus'); render(); },
  gramOpen() { show('grammatik'); },
  gramUeben() { startDrill('gram', null, null, false); },
  gramHolen() { buildExercises(null); },
  talkAgain() {
    if (!talk.topic.begriffe) { const { topic, skip, format, length, worte, mehr } = talk; startTalk(talk.fromRound, talk.boss ? topic : null, talk.length); Object.assign(talk, { topic, skip, format, length, worte, mehr }); render(); return; }
    // After the second try a new pair starts.
    if (talk.audioUrl) URL.revokeObjectURL(talk.audioUrl);
    const fehlte = talk.tries.length === 1 && talk.faden ? fehlt(talk, talk.haken) : '', kiTipp = talk.tries.length === 1 ? talk.gram?.faden?.tipp || '' : '';
    Object.assign(talk, freshTake(), { fehlte, kiTipp }, talk.tries.length >= 2 ? { tries: [] } : {});
    render(); window.scrollTo(0, 0);
  },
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
  flashQuit() { const back = prev(); flash = null; show(back); },
  synTest() { const p = Q.nextPack(state.progress.syn); if (p) startDrill('syn', p.id, null, !!state.current); },
  eselTest() { startDrill('esel', flash.pack, null, false); },
  eselPractice() { startDrill('eselfrei', null, null, false); },
  artStart() { const p = K.nextPack(state.progress.artikel); if (p) startDrill('art', p.id, null, !!state.current); },
  artPractice() { startDrill('artfrei', null, null, !!state.current); },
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
    const back = prev();
    lese = null; show(back);
  },
  talkQuit() {
    if (talk.phase === 'rec' && !confirm('Aufnahme abbrechen?')) return;
    const back = prev();
    show(back); talk = null;
  },
  back() { show(prev()); },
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
    if (drill.view === 'q' && drill.run.pos > 0) toast('Gespeichert, später geht es hier weiter.');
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
    if (!confirm(`Wirklich alles löschen${O.signedIn(konto) ? ', auch in deinem Konto' : ''}? Das kann nicht rückgängig gemacht werden.`)) return;
    commit(S.emptyState()); D.clearDrill();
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
      state = next; S.save(state); D.clearDrill();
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
  async kontoTeilen() {
    const an = !state.settings.teilen;
    if (an && !confirm('Deine Freunde sehen dann auch deine Schwachstellen, dein Lesetempo und deine Füllwörter. Einschalten?')) return;
    const set = v => commit({ ...state, settings: { ...state.settings, teilen: v } });
    // Only counts once the card is changed on the server, otherwise the switch would promise too much.
    set(an);
    const r = await sendKarte();
    if (!r.ok) { set(!an); toast('Nicht geändert. ' + r.error); } else toast(an ? 'Freunde sehen das jetzt' : 'Freunde sehen das nicht mehr');
    if (screen === 'konto') render();
  },
  async einladen() {
    const text = F.inviteText(einladung.code, APP_URL);
    try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(text); toast('Einladung kopiert'); } catch (_) { toast('Kopieren geht hier nicht. Schick den Code von Hand.'); }
  },
  einladungNeu() { if (confirm('Neuen Code machen? Der alte gilt dann nicht mehr.')) ladeEinladung(true); },
  async codeKopieren() { try { await navigator.clipboard.writeText(F.showInvite(konto.invite)); toast('Code kopiert'); } catch (_) { toast('Kopieren geht hier nicht. Schreib den Code ab.'); } },
  async kontoNeuerCode() {
    const email = O.waitingFor(konto);
    if (!email || O.resendIn(konto)) return;
    const r = await O.sendCode(email);
    if (r.ok || r.zuFrueh) codeUnterwegs(email, r);
    // The field stays, whatever happens: the code from the last mail may still be valid.
    kontoMsg = r.ok ? 'Neuer Code ist unterwegs. Nimm den aus der neuesten E-Mail.' : r.zuFrueh ? SCHON_DA : r.error;
    render();
  },
  kontoZurueck() { neuMail = ''; kontoMsg = ''; box.set({ ...konto, waiting: null }); render(); },
  kontoNochmal() { kontoMsg = ''; render(); kontoStart(); },
  kontoGeraet() { box.set({ ...konto, owner: konto.userId, rev: wahl.rev, dirty: true }); wahl = null; render(); kontoSync(); },
  kontoLaden() { takeOver(wahl.state, wahl.rev); wahl = null; render(); toast('Stand aus deinem Konto geladen'); },
  async kontoJetzt() { await kontoSync(); toast(konto.lastError || (konto.dirty ? 'Wird gerade gesichert' : 'Alles gesichert')); },
  async kontoRaus() {
    await kontoSync();
    if (!confirm(konto.dirty ? 'Dein letzter Stand ist noch nicht im Konto gesichert. Er bleibt aber auf diesem Gerät. Trotzdem abmelden?' : 'Abmelden? Dein Stand bleibt auf diesem Gerät und im Konto.')) return;
    const old = konto; clearTimeout(kontoTimer); box.set(O.signOut(konto)); wahl = null; render();
    O.endSession({ get: () => old, set() {} });   // tells the server, the device is signed out either way
  },
  async kontoWeg() {
    if (!confirm('Konto und den Lernstand darin wirklich löschen? Das kann nicht rückgängig gemacht werden.')) return;
    const r = await O.deleteAccount(box);
    if (!r.ok) { toast(r.error); return; }
    clearTimeout(kontoTimer); wahl = null;
    box.set({ ...O.emptyKonto(), device: konto.device });
    render(); toast('Konto gelöscht');
  },
};

async function freundJa(id) {
  const r = await O.confirmFriend(box, id);
  toast(r.ok ? 'Ihr seid jetzt Freunde' : r.error);
  if (r.ok) ladeFreunde(true);
}
async function freundWeg(id) {
  const f = (konto.freunde?.liste || []).find(x => x.id === id); if (!f) return;
  if (!confirm({ freund: `Freundschaft mit ${f.name} beenden? Ihr seht euch dann nicht mehr.`, anfrage: `Anfrage von ${f.name} ablehnen?`, wartet: 'Anfrage zurückziehen?' }[f.art])) return;
  const r = await O.removeFriend(box, id);
  if (!r.ok) { toast(r.error); return; }
  if (screen === 'freund') show('freunde'); else ladeFreunde(true);
}

const MAIL_STATT_EINLADUNG = 'Das ist der Code aus der E-Mail. Hier brauchst du den Einladungscode, zum Beispiel 12345-ABCDE.';
const SCHON_DA = 'Du hast gerade erst einen Code bekommen. Gib ihn hier ein.';
const codeUnterwegs = (email, r) => box.set({ ...konto, waiting: O.waitFor(email, r.zuFrueh || undefined), lastError: null });
// Only the button changes, so that a code typed halfway stays in the field.
function neuKnopf() {
  const b = document.getElementById('kNeu'); if (!b) return;
  const s = O.resendIn(konto);
  b.disabled = s > 0; b.textContent = s ? `Neuer Code in ${s} s` : 'Neuen Code schicken';
}
setInterval(neuKnopf, 1000);

const forms = {
  async kontoEinladung() {
    const raw = document.getElementById('kInvite').value, invite = F.cleanInvite(raw), email = neuMail;
    if (O.looksLikeMailCode(raw)) { kontoMsg = MAIL_STATT_EINLADUNG; render(); return; }
    const r = invite.length === 10 ? await O.sendCode(email, invite) : { ok: false, error: 'Der Code hat 10 Zeichen. Bitte prüf ihn noch mal.' };
    const weiter = r.ok || r.zuFrueh;
    kontoMsg = r.ok ? '' : r.zuFrueh ? SCHON_DA : r.error;
    box.set({ ...konto, invite });
    if (weiter) { codeUnterwegs(email, r); neuMail = ''; }
    render();
    if (weiter) document.getElementById('kCode')?.focus();
  },
  async freundCode() {
    const raw = document.getElementById('fCode').value, code = F.cleanInvite(raw);
    if (O.looksLikeMailCode(raw)) { toast(MAIL_STATT_EINLADUNG); return; }
    const r = await O.askFriend(box, code);
    toast(r.ok ? { angefragt: 'Anfrage geschickt', freunde: 'Ihr seid jetzt Freunde', schon: 'Deine Anfrage wartet noch', selbst: 'Das ist dein eigener Code' }[r.data] || 'Der Code stimmt nicht oder ist abgelaufen' : r.error);
    if (r.ok && ['angefragt', 'freunde'].includes(r.data)) { document.activeElement?.blur(); ladeFreunde(true); }
  },
  async kontoMail() {
    const email = O.cleanMail(document.getElementById('kMail').value);
    const r = await O.sendCode(email);
    const weiter = r.ok || r.zuFrueh;
    kontoMsg = r.ok || r.neu ? '' : r.zuFrueh ? SCHON_DA : r.error;
    if (weiter) codeUnterwegs(email, r);
    if (r.neu) neuMail = email;
    render();
    if (weiter) document.getElementById('kCode')?.focus(); else if (!r.neu) document.getElementById('kMail').value = email;
  },
  async kontoCode() {
    const raw = document.getElementById('kCode').value;
    const r = O.looksLikeInvite(raw) ? { ok: false, error: 'Das ist der Einladungscode. Hier brauchst du die Zahlen aus der E-Mail.' }
      : await O.verify(konto, O.waitingFor(konto), O.cleanCode(raw));
    kontoMsg = r.ok ? '' : r.error;
    if (r.ok) box.set(r.konto);
    render();
    if (r.ok) await kontoStart();
  },
  async kontoName() {
    const name = O.cleanName(document.getElementById('kName').value);
    if (!name) return;
    const r = await O.saveName(box, name);
    kontoMsg = r.ok ? '' : r.error;
    if (r.ok) box.set({ ...konto, name });
    render();
    if (r.ok) { ladeFreunde(true); kontoSync(); }
    if (!r.ok && document.getElementById('kName')) document.getElementById('kName').value = name;
  },
};
$app.addEventListener('submit', async e => {
  e.preventDefault();
  const btn = e.target.querySelector('.btn');
  if (btn.disabled) return;
  btn.disabled = true;   // one tap, one mail
  try { await forms[e.target.dataset.form]?.(); } finally { btn.disabled = false; }
});

$app.addEventListener('click', e => {
  if (e.target.dataset.pt) { toast(e.target.dataset.pt); return; }
  const el = e.target.closest('[data-go],[data-action],[data-min],[data-level],[data-pick],[data-chip],[data-unpick],[data-topic],[data-esel],[data-art],[data-len],[data-format],[data-haken],[data-ans],[data-mode],[data-weak],[data-theme-set],[data-freund],[data-frja],[data-frweg]');
  if (!el) return;
  goingBack = el.textContent.trim().startsWith('‹');
  if (el.dataset.go) show(el.dataset.go);
  else if (el.dataset.freund) { freundId = el.dataset.freund; show('freund'); }
  else if (el.dataset.frja) freundJa(el.dataset.frja);
  else if (el.dataset.frweg) freundWeg(el.dataset.frweg);
  else if (el.dataset.level) levelTap(el.dataset.level);
  else if (el.dataset.weak) startDrill('schwach', el.dataset.weak, null, false);
  else if (el.dataset.esel) startEsel(el.dataset.esel);
  else if (el.dataset.art) startDrill('art', el.dataset.art, null, !!state.current);
  else if (el.dataset.topic) { topicId = el.dataset.topic; show('thema'); }
  else if (el.dataset.pick) pickOption(+el.dataset.pick);
  else if (el.dataset.chip) { drill.prep.picked.push(+el.dataset.chip); render(); }
  else if (el.dataset.unpick) { drill.prep.picked.splice(+el.dataset.unpick, 1); render(); }
  else if (el.dataset.min) { pickedMinutes = Number(el.dataset.min); render(); }
  else if (el.dataset.themeSet) { window.appTheme?.set(el.dataset.themeSet); render(); }
  else if (el.dataset.mode) { setReadMode(el.dataset.mode); render(); }
  else if (el.dataset.format) { if (talk.format !== el.dataset.format) talk.worte = ['', '', '', '']; talk.format = el.dataset.format; render(); }
  else if (el.dataset.haken) { const i = Number(el.dataset.haken); talk.haken[i] = !talk.haken[i]; talk.selbst = true; render(); $app.querySelector(`[data-haken="${i}"]`)?.focus({ preventScroll: true }); }
  else if (el.dataset.len) { talk.length = Number(el.dataset.len); render(); }
  else if (el.dataset.ans) { const [q, o] = el.dataset.ans.split('-').map(Number); lese.answers[q] = o; render(); }
  else actions[el.dataset.action]?.();
  goingBack = false;
});

/* ---------- swiping ---------- */
const $nav = document.getElementById('nav');
const tabNow = () => TABS.findIndex(t => t[0] === (screen === 'sprechen' ? 'sprechen' : root));
const tabButton = i => $nav.querySelector(`[data-tab="${TABS[i][0]}"]`);

// What a swipe does here: { prev, next }, each { name, go }. Screens where a slip of the finger would cost
// something (recording, reading, cards, endless practice, a running round) have none, there the button is the way out.
function swipeTargets() {
  const cleanTalk = talk?.phase === 'intro' && !talk.tries.length;
  if (!state.current && (['home', 'alle', 'fortschritt'].includes(screen) || (screen === 'sprechen' && cleanTalk && !trail.length))) {
    const at = tabNow(), to = i => TABS[i] && { name: TABS[i][0], tab: i, go: () => tabButton(i).click() };
    return { prev: to(at - 1), next: to(at + 1) };
  }
  if (screen === 'karten' || (screen === 'lesen' && lese?.phase !== 'intro') || (screen === 'sprechen' && !cleanTalk && talk?.phase !== 'result')) return {};
  if (screen === 'ueben' && drill?.kind === 'frei' && drill.view === 'q') return {};
  const btn = () => [...$app.querySelectorAll('.icon-btn')].find(b => b.textContent.trim().startsWith('‹'));
  const b = btn(); if (!b) return {};
  return { prev: { name: prev(), back: true, go: () => btn()?.click() } };
}

// The neighbour is only a picture of the screen. The real one is drawn when the swipe is done.
function neighbour(t, side) {
  const el = document.createElement('div');
  el.className = 'daneben'; el.inert = true; el.setAttribute('aria-hidden', 'true');
  const keep = [talk, trail];
  if (t.name === 'sprechen' && !t.back) talk = newTalk(false);
  trail = walk(trail, screen, t.name, !t.back);      // so its own "‹" button names the right screen
  try { el.innerHTML = `<div>${views[t.name]()}</div>`; } catch { /* an empty page is fine for a moment */ }
  [talk, trail] = keep;
  if (t.back && el.firstChild) el.firstChild.style.marginTop = `${-(scrollAt[t.name] || 0)}px`;
  el.style.left = `${side * 100}%`;
  document.body.append(el);
  return el;
}

let drag = null;        // the finger on the page or on the bar
let sliding = false;    // a page is on its way, new touches wait

function place(x) {
  $app.style.transform = x ? `translateX(${x}px)` : '';
  for (const el of document.querySelectorAll('.daneben')) el.style.transform = `translateX(${x}px)`;
}
function dropTo(at) { $nav.style.setProperty('--tab', String(at)); }

document.addEventListener('touchstart', e => {
  if (drag && e.touches.length > 1) { endDrag(true); return; }
  if (sliding || e.touches.length > 1 || e.target.closest('input, textarea, audio')) return;
  const p = e.touches[0];
  drag = { x0: p.clientX, y0: p.clientY, last: [[p.clientX, e.timeStamp]], bar: !!e.target.closest('#nav'), screen };
  drag.to = drag.bar ? {} : swipeTargets();
  // Going back starts at the left edge only, so scrolling never does it by accident.
  if (drag.to.prev?.back && !fromEdge(p.clientX, innerWidth)) drag = null;
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (!drag) return;
  const p = e.touches[0], dx = p.clientX - drag.x0;
  if (!drag.on) {
    const a = axis(dx, p.clientY - drag.y0);
    if (!a) return;
    if (a === 'y' || screen !== drag.screen) { drag = null; return; }
    drag.on = true; drag.x0 = p.clientX;          // start from here, so the page does not jump
    if (!drag.bar && !drag.to.prev && !drag.to.next) { drag = null; return; }
    drag.width = innerWidth; drag.at = tabNow();
    document.body.classList.add('zieht');
  }
  if (e.cancelable) e.preventDefault();
  drag.last = [...drag.last.filter(l => e.timeStamp - l[1] < 80), [p.clientX, e.timeStamp]];
  if (drag.bar) {
    const r = $nav.getBoundingClientRect();
    drag.drop = dropAt(p.clientX - r.left - 6, r.width - 12, TABS.length);
    dropTo(drag.drop);
    return;
  }
  let x = p.clientX - drag.x0;
  const side = x > 0 ? 'prev' : 'next', t = drag.to[side];
  if (t && !drag[side]) drag[side] = neighbour(t, x > 0 ? -1 : 1);
  if (!t) x *= .25;                                // nothing there: the page gives a little and holds
  drag.x = x; place(x);
  if (t && !t.back) dropTo(drag.at - x / drag.width);
}, { passive: false });

function endDrag(cancelled) {
  const d = drag; drag = null;
  if (!d?.on) return;
  document.body.classList.remove('zieht');
  if (d.bar) {
    const i = Math.round(d.drop ?? d.at);
    if (cancelled || i === d.at) dropTo(d.at); else tabButton(i).click();
    return;
  }
  const x = d.x || 0, t = d.to[x > 0 ? 'prev' : 'next'];
  const [a, b] = [d.last[0], d.last[d.last.length - 1]], speed = b[1] > a[1] ? (b[0] - a[0]) / (b[1] - a[1]) : 0;
  const go = !cancelled && t && screen === d.screen && turns(x, speed, d.width);
  sliding = true;
  document.body.classList.add('gleitet');
  place(go ? Math.sign(x) * d.width : 0);
  if (!t?.back) dropTo(go ? t.tab : d.at);
  setTimeout(() => {
    document.body.classList.remove('gleitet');
    // The screen may have changed on its own meanwhile, then that one stays.
    if (go && screen === d.screen) { slid = true; try { t.go(); } finally { slid = false; } }
    place(0);
    document.querySelectorAll('.daneben').forEach(el => el.remove());
    sliding = false;
  }, calm.matches ? 0 : MITTEL + 20);
}
document.addEventListener('touchend', e => {
  if (drag?.on) drag.last = [...drag.last.filter(l => e.timeStamp - l[1] < 80), [drag.last.at(-1)[0], e.timeStamp]];
  endDrag(false);
}, { passive: true });
document.addEventListener('touchcancel', () => endDrag(true), { passive: true });

// iOS shows the pressed state (:active) only when the page listens for touches.
document.addEventListener('touchstart', () => {}, { passive: true });

// Glass lights up where the finger is.
document.addEventListener('pointerdown', e => {
  const g = e.target.closest?.('.tile, .cardbtn, .glas'); if (!g) return;
  const r = g.getBoundingClientRect();
  g.style.setProperty('--x', `${e.clientX - r.left}px`); g.style.setProperty('--y', `${e.clientY - r.top}px`);
  g.classList.add('beruehrt');
}, { passive: true });
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => document.querySelectorAll('.beruehrt').forEach(g => g.classList.remove('beruehrt')), { passive: true });

// 'play' does not bubble, so it is caught on the way down.
$app.addEventListener('play', () => { if (talk && screen === 'sprechen') talk.heard = true; }, true);
$app.addEventListener('input', e => {
  if (e.target.id === 'synSearch') filterSyn(e.target.value);
  if (e.target.dataset.wort && talk) talk.worte[e.target.dataset.wort] = e.target.value;
});
// Return on the keyboard goes to the next keyword, after the last one the keyboard closes.
$app.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || !e.target.dataset.wort) return;
  e.preventDefault();
  const next = $app.querySelector(`[data-wort="${Number(e.target.dataset.wort) + 1}"]`);
  if (next) next.focus(); else e.target.blur();
});

$app.addEventListener('change', async e => {
  if (e.target.id !== 'importIn') return;
  const f = e.target.files[0]; if (!f) return;
  try {
    const next = S.parseBackup(await f.text());
    if (!confirm(`Backup mit ${next.history.length} Runden laden? Dein aktueller Stand wird ersetzt.`)) return;
    commit(next); D.clearDrill();
    toast('Backup geladen');
    show('home');
    autoSync();
  } catch (err) { toast(err.message); }
  e.target.value = '';
});

/* ---------- startup ---------- */
// A round left open from an earlier day is closed so it counts for that day.
if (state.current && state.current.date !== today()) commit(S.endRound(state));
// Mistakes from another device or an old backup become cards.
{ const cards = C.syncFromMistakes(state.cards, state.progress.mistakes, today()); if (cards !== state.cards) commit({ ...state, cards }); }

const invited = O.signedIn(konto) ? '' : F.inviteFrom(location.hash);
if (invited) { box.set({ ...konto, invite: invited }); screen = standalone ? 'konto' : 'willkommen'; }
// The app was closed while the code was being looked up, or right after it was typed in: go on there.
if (O.waitingFor(konto) || (O.signedIn(konto) && konto.owner !== konto.userId)) screen = 'konto';
// Right after an update: go on where the person was.
const zurueck = screen === 'home' ? U.placeFrom(sessionStorage.getItem(PLACE_KEY)) : null;
sessionStorage.removeItem(PLACE_KEY);
if (zurueck) { screen = zurueck.screen; root = zurueck.root; trail = zurueck.trail; }
render();
if (zurueck) {
  window.scrollTo(0, zurueck.y || 0);
  if (screen === 'freunde') { ladeFreunde(true); ladeEinladung(); }
  toast('Neue Version geladen');
}
if (O.signedIn(konto) && konto.owner !== konto.userId) kontoStart();
autoSync(); // catch up on rounds that could not be sent last time
window.addEventListener('online', () => autoSync());

// The daily reminder was removed on 16.12.2026. Give the old push address back, nothing is sent any more.
(async () => {
  if (!sync.pushAt) return;
  try { await (await (await navigator.serviceWorker.ready).pushManager?.getSubscription())?.unsubscribe(); } catch (_) {}
  const { pushAt, pushEndpoint, pushZeiten, ...rest } = sync;
  sync = rest; Y.saveSync(sync);
})();

(async () => {
  try { persisted = navigator.storage?.persist ? await navigator.storage.persist() : null; } catch (_) {}
})();

// Offline support. A new version is installed in the background, loadUpdate() brings it onto the screen.
if ('serviceWorker' in navigator) {
  // iOS keeps the app in memory for days, and the browser only looks for a new version on a real start.
  // So the app asks itself: on every return to it, and now and then while it is open.
  navigator.serviceWorker.register('sw.js').then(reg => {
    let last = Date.now();
    const check = (gap = 0) => {
      if (document.visibilityState !== 'visible' || Date.now() - last < gap) return;
      last = Date.now(); reg.update().catch(() => {});   // offline: next time
    };
    document.addEventListener('visibilitychange', () => check(5000));
    window.addEventListener('online', () => check());
    setInterval(() => check(U.CHECK_EVERY), 60000);
  }).catch(() => {});
  let first = !navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (first) { first = false; return; }
    updateReady = true;
  });
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') {
    flushPractice();
    if (state.current) { const on = screen !== 'home'; state = on ? S.pauseBlock(state) : state; S.save(state); }
  } else if (state.current) state = { ...state, current: { ...state.current, blockStartedAt: Date.now() } };
  // Time in another app or with the screen locked is not reading time.
  if (screen === 'lesen' && lese?.phase === 'read') {
    if (document.visibilityState === 'hidden') lese.awayAt = Date.now();
    else if (lese.awayAt) { lese.startedAt += Date.now() - lese.awayAt; lese.awayAt = 0; }
  }
  // iOS drops the wake lock when the app goes to the background; ask again on return.
  if (document.visibilityState === 'visible' && (state.current || screen === 'tempo' || screen === 'lesen')) keepAwake(true);
  if (document.visibilityState === 'visible') autoSync();
});
