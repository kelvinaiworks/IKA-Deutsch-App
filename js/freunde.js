// What friends see of each other: a small card, never the learning state itself. Pure, so it can be tested.
import { streakInfo, totalXp, rankFor, mapStats, secondsByDay } from './game.js';
import { avg7 } from './reading.js';

const day = 86400000;
const minus = (date, n) => new Date(Date.parse(date) - n * day).toISOString().slice(0, 10);

// geteilt: only then the private part is put on the card. Without it the data never leaves the own account.
export function karte(state, today, { geteilt = false, schwach = [] } = {}) {
  const st = streakInfo(state, today), sec = secondsByDay(state), m = mapStats(state.progress), p = state.progress;
  const tage = {};
  for (let i = 0; i < 7; i++) { const d = minus(today, i); if (sec[d]) tage[d] = Math.round(sec[d]); }
  const packs = x => Object.keys(x?.packs || {}).length;
  const k = {
    datum: today, streak: st.streak, joker: st.jokers, gezaehlt: st.todayCounted, tage,
    minuten: Math.round(Object.values(sec).reduce((s, n) => s + n, 0) / 60), xp: totalXp(state),
    level: m.levelsDone, bosse: m.bossesDone, artikel: packs(p.artikel) * 20, synonyme: packs(p.syn) * 10, texte: (p.reading?.done || []).length,
  };
  if (geteilt) {
    const runs = (p.speak?.runs || []).filter(r => r.transcript).slice(-5);
    k.privat = {
      schwach: schwach.slice(0, 5),
      leise: avg7(p.reading?.runs || [], today) || 0, laut: avg7(p.reading?.laut || [], today, 'cwpm') || 0,
      fuell: runs.length ? Math.round(runs.reduce((s, r) => s + r.fpm, 0) / runs.length * 10) / 10 : null,
    };
  }
  return k;
}

// The card was written by somebody else's device: take numbers as numbers and nothing else.
const num = v => Number.isFinite(+v) ? Math.max(0, +v) : 0;
export function lesen(raw, today) {
  if (!raw || typeof raw !== 'object') return null;
  const datum = /^\d{4}-\d\d-\d\d$/.test(raw.datum) ? raw.datum : today;
  // The friend may not have opened the app for days. Then the streak on the card is old and has to be judged here.
  const missed = datum >= today ? 0 : Math.round((Date.parse(today) - Date.parse(datum)) / day) - (raw.gezaehlt === true ? 1 : 0);
  const xp = Math.round(num(raw.xp));
  const woche = Array.from({ length: 7 }, (_, i) => { const d = minus(today, 6 - i); return { datum: d, sekunden: num(raw.tage?.[d]) }; });
  const pr = raw.privat;
  return {
    streak: missed > num(raw.joker) ? 0 : Math.round(num(raw.streak)), xp, rang: rankFor(xp).name, woche,
    heute: woche[6].sekunden, minuten: Math.round(num(raw.minuten)),
    level: num(raw.level), bosse: num(raw.bosse), artikel: num(raw.artikel), synonyme: num(raw.synonyme), texte: num(raw.texte),
    privat: pr && typeof pr === 'object' ? {
      schwach: (Array.isArray(pr.schwach) ? pr.schwach : []).slice(0, 5).map(s => String(s).slice(0, 80)),
      leise: Math.round(num(pr.leise)), laut: Math.round(num(pr.laut)), fuell: pr.fuell === null || pr.fuell === undefined ? null : num(pr.fuell),
    } : null,
  };
}

/* ---------- invitation ---------- */

// The code has only 0-9 and A-F. People type O for 0 and I or l for 1.
export const cleanInvite = s => s.toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-F]/g, '').slice(0, 10);
export const showInvite = c => `${c.slice(0, 5)}-${c.slice(5)}`;
// Behind the #, so the code is never sent to the web server.
export const inviteLink = (c, base) => `${base}#einladung=${c}`;
export function inviteFrom(hash) { const m = /^#einladung=([^&]+)/.exec(hash || ''), c = m ? cleanInvite(m[1]) : ''; return c.length === 10 ? c : ''; }
export const inviteText = (c, base) => `Lern mit mir in meiner Deutsch-App. Öffne den Link in Safari, dort steht, wie es geht:\n${inviteLink(c, base)}\n\nDein Einladungscode: ${showInvite(c)} (gilt 7 Tage)`;
