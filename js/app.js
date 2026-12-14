import { TIME_OPTIONS, BLOCKS, buildRound, localDate } from './session.js';
import * as S from './store.js';
import * as G from './game.js';
import { VERSION } from './version.js';
import * as Y from './sync.js';
import * as D from './drill.js';
import * as C from './cards.js';
import { TOPICS, LEVEL_TOPIC } from './content/wissen.js';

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
  return buildRound(minutes, { dueCards: C.dueCount(state.cards, today()), date: today() });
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
  clearTimeout(autoNext);
  if (name === 'home' && reloadWhenHome) { location.reload(); return; }
  render();
  window.scrollTo(0, 0);
}

function render() {
  const views = { home, zeit, runde, ende, einstellungen, karte, ueben, wissen, thema };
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
    <button class="card cardbtn" data-go="wissen">
      <h2 style="margin:0">Erklärungen und Eselsbrücken</h2>
      <span class="small mute">Fälle, Artikel, Satzbau einfach erklärt</span>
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
    ${b.id === 'grammatik' ? grammarCard() : b.id === 'wiederholung' ? reviewCard() : `<div class="placeholder">Die Übung dazu kommt in Task ${b.task}. Bis dahin läuft hier nur der Timer.</div>`}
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

function startDrill(kind, wi, li, fromRound) {
  const items = kind === 'test' ? D.placementItems() : kind === 'review' ? C.reviewItems(state.cards, today())
    : kind === 'boss' ? D.bossItems(wi) : D.levelItems(wi, li);
  if (!items.length) { toast('Gerade nichts zu üben.'); return; }
  const info = kind === 'review'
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
  if (D.isOver(drill.run)) return finishDrill();
  prepItem();
  render();
}

function finishDrill() {
  const date = today();
  const sc = D.score(drill.run);
  let progress = state.progress, newlyPassed = false, placement = null;
  let cards = state.cards;
  if (drill.kind === 'review') {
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
  const back = drill.fromRound && state.current ? 'runde' : drill.kind === 'test' || drill.kind === 'review' ? 'home' : 'karte';
  drill = null;
  show(back);
}

function solution(it) {
  if (it.t === 'o') return D.orderSentence(it);
  return it.s.includes('___') ? plain(D.fill(it.s, it.a)) : `${plain(it.s)} <b>${it.a}</b>`;
}

function ueben() {
  const d = drill;
  const backLabel = d.fromRound && state.current ? '‹ Runde' : d.kind === 'test' || d.kind === 'review' ? '‹ Start' : '‹ Karte';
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
      <div class="opts ${it.o.every(o => o.length <= 12) ? 'short' : ''}">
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
    <div class="bar"><button class="icon-btn" data-action="drillQuit">${backLabel}</button><span class="mute small">${pos} / ${run.queue.length}</span></div>
    <div class="qbar"><i style="width:${Math.round(100 * run.pos / run.queue.length)}%"></i></div>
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
  const back = `<button class="btn ghost" data-action="drillQuit">${d.fromRound && state.current ? 'Zurück zur Runde' : d.kind === 'test' || d.kind === 'review' ? 'Zum Start' : 'Zur Karte'}</button>`;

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
    ${passed && n && D.hasContent(n.wi) ? `<button class="btn" data-action="drillNext">Weiter: ${n.title}</button>` : ''}
    <button class="btn ${passed ? 'ghost' : ''}" data-action="drillAgain">${passed ? 'Nochmal spielen' : 'Nochmal versuchen'}</button>
    ${back}`;
}

/* ---------- explanations ---------- */

// Item ids look like "w2-3-7": world, level, number.
function itemTopic(it) {
  if (!it.id) return null;
  const [wid, lv] = it.id.split('-');
  return LEVEL_TOPIC[wid] ? LEVEL_TOPIC[wid][+lv - 1] : null;
}

function topicFor(wi, li) {
  const w = G.WORLDS[wi];
  return w && LEVEL_TOPIC[w.id] ? LEVEL_TOPIC[w.id][li] : null;
}

function wissen() {
  const groups = G.WORLDS.filter(w => TOPICS.some(t => t.world === w.id));
  return `
    <div class="bar"><button class="icon-btn" data-go="home">‹ Zurück</button><span></span></div>
    <h1>Erklärungen</h1>
    <p class="mute">Wie Deutsch funktioniert, einfach erklärt. Mit Eselsbrücken, die du dir merken kannst.</p>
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
    <div class="bar"><button class="icon-btn" data-action="topicBack">${backLabel}</button><span class="mute small">${G.WORLDS.find(w => w.id === t.world).name}</span></div>
    <h1>${t.title}</h1>
    <div class="card explain">${t.what}</div>
    <div class="card tipcard"><b class="small">Eselsbrücken</b>
      <ul class="bridges">${t.bridges.map(b => `<li>${b}</li>`).join('')}</ul></div>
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
  drillQuit() {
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
  const el = e.target.closest('[data-go],[data-action],[data-min],[data-level],[data-pick],[data-chip],[data-unpick],[data-topic]');
  if (!el) return;
  if (el.dataset.go) show(el.dataset.go);
  else if (el.dataset.level) levelTap(el.dataset.level);
  else if (el.dataset.topic) { if (screen !== 'thema') topicBack = screen; topicId = el.dataset.topic; show('thema'); }
  else if (el.dataset.pick) pickOption(+el.dataset.pick);
  else if (el.dataset.chip) { drill.prep.picked.push(+el.dataset.chip); render(); }
  else if (el.dataset.unpick) { drill.prep.picked.splice(+el.dataset.unpick, 1); render(); }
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
// Mistakes made before Task 5 (or on another device) become cards.
{ const cards = C.syncFromMistakes(state.cards, state.progress.mistakes, today()); if (cards !== state.cards) commit({ ...state, cards }); }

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
