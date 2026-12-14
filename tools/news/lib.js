// Pure helpers for the daily news job (tested in tests/news.test.js).
import { GESETZE, PSYCHOLOGIE, PHILOSOPHIE } from './themen.js';

export const NICHES = {
  marketing: {
    name: 'Marketing & Brands',
    feeds: [
      { medium: 'Horizont', url: 'https://www.horizont.net/news/feed/' },
      { medium: 'onlinemarketing.de', url: 'https://onlinemarketing.de/feed' },
      { medium: 't3n', url: 'https://t3n.de/rss.xml', topic: true },
    ],
  },
  ki: {
    name: 'KI & Tech',
    feeds: [
      { medium: 'heise', url: 'https://www.heise.de/thema/Kuenstliche-Intelligenz.xml' },
      { medium: 'The Decoder', url: 'https://the-decoder.de/feed/' },
      { medium: 'Golem', url: 'https://www.golem.de/rss.php?feed=RSS2.0' },
    ],
  },
  // Evergreen niches: no news, Claude writes about the next topic of the list.
  psychologie: { name: 'Psychologie', topics: PSYCHOLOGIE },
  philosophie: { name: 'Philosophie', topics: PHILOSOPHIE },
  gesetze: { name: 'Gesetz des Tages', topics: GESETZE },
};

// Two texts a day, niches take turns: each one comes every 2 to 3 days.
export const ROTATION = ['marketing', 'psychologie', 'ki', 'gesetze', 'philosophie'];
export const PER_DAY = 2;

export function nichesForDay(dateStr, rotation = ROTATION, perDay = PER_DAY) {
  const day = Math.floor(Date.parse(dateStr + 'T12:00:00Z') / 86400000);
  return Array.from({ length: perDay }, (_, i) => rotation[(day * perDay + i) % rotation.length]);
}

// First topic never used; once all are used, the one used longest ago. usedList is oldest first.
export function nextTopic(topics, usedList = []) {
  const fresh = topics.find(t => !usedList.includes(t.thema));
  if (fresh) return fresh;
  const last = t => usedList.lastIndexOf(t.thema);
  return topics.reduce((a, b) => (last(b) < last(a) ? b : a));
}
export const USED_LINKS = 400;

// General tech feeds only count for marketing when the headline is about marketing.
export const MARKETING_TOPIC = /marke|marketing|werb|kampagne|agentur|influencer|creator|social|tiktok|instagram|linkedin|youtube|reichweite|e-?commerce|onlineshop|handel|kunde|brand|seo|newsletter|content/i;
// Ads and paywalled teasers make poor learning texts.
export const SKIP = /^(anzeige|sponsored|advertorial)\b|\(g\+\)|heise\+|\bplus\b:/i;

export const KEEP_TEXTS = 60;      // archive doubles as the reserve when a run fails
export const MIN_ARTICLE = 1500;   // chars of article text needed to write from the full article

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '' };
export function decode(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m);
}
export const stripTags = s => decode(decode(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

function tag(block, name) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? m[1] : '';
}

// RSS <item> and Atom <entry>, enough for the six feeds above.
export function parseFeed(xml, medium) {
  const blocks = xml.match(/<(item|entry)[\s>][\s\S]*?<\/\1>/gi) || [];
  return blocks.map(b => {
    let link = stripTags(tag(b, 'link'));
    if (!link) { const m = b.match(/<link[^>]*href="([^"]+)"/i); link = m ? m[1] : ''; }
    const date = stripTags(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date'));
    return {
      medium,
      title: stripTags(tag(b, 'title')),
      teaser: stripTags(tag(b, 'description') || tag(b, 'summary') || tag(b, 'content')).slice(0, 600),
      link: decode(link).trim(),
      time: Date.parse(date) || 0,
    };
  }).filter(i => i.title && /^https?:\/\//.test(i.link) && !SKIP.test(i.title));
}

// Newest first, nothing already used, nothing older than maxAgeDays.
export function candidates(items, usedLinks, now, maxAgeDays = 3) {
  const used = new Set(usedLinks);
  const min = now - maxAgeDays * 86400000;
  return items
    .filter(i => !used.has(i.link) && (i.time === 0 || i.time >= min))
    .sort((a, b) => b.time - a.time);
}

// Paragraph text of an article page; teasers and menus are short, so short <p> are dropped.
export function articleText(html) {
  const body = html.replace(/<(script|style|nav|header|footer|aside)[\s\S]*?<\/\1>/gi, ' ');
  return (body.match(/<p[\s>][\s\S]*?<\/p>/gi) || [])
    .map(stripTags)
    .filter(p => p.length > 60)
    .join('\n\n')
    .slice(0, 9000);
}

export const words = text => text.split(/\s+/).filter(w => /[a-zäöüß0-9]/i.test(w));

// German syllables approximated by vowel groups (ei, au, ie count once).
export function syllables(word) {
  const g = word.toLowerCase().match(/[aeiouäöüy]+/g);
  return Math.max(1, g ? g.length : 1);
}

// Flesch reading ease for German (Amstad): 180 - words per sentence - 58.5 * syllables per word.
// 0-30 very hard, 30-50 hard, 50-60 fairly hard, 60-70 medium, 70+ easy.
export function fleschDE(text) {
  const w = words(text);
  if (!w.length) return 0;
  const sentences = Math.max(1, (text.match(/[.!?]+(\s|$)/g) || []).length);
  const syl = w.reduce((s, x) => s + syllables(x), 0);
  const v = 180 - w.length / sentences - 58.5 * (syl / w.length);
  return Math.round(Math.min(100, Math.max(0, v)));
}

// Problems that should stop a generated text from being published.
export function checkText(t) {
  const errs = [];
  const n = words(t.text).length;
  if (n < 130 || n > 280) errs.push(`Länge ${n} Wörter`);
  if (t.fragen.length !== 3) errs.push(`${t.fragen.length} Fragen`);
  for (const f of t.fragen) {
    if (f.optionen.length !== 4) errs.push('Frage ohne 4 Optionen');
    if (!(f.richtig >= 0 && f.richtig < f.optionen.length)) errs.push('Lösung fehlt');
  }
  if (t.begriffe.length < 2) errs.push('zu wenige Begriffe');
  return errs;
}

// New texts first, one per niche and day, capped so the file stays small.
export function mergeArchive(archive, fresh, keep = KEEP_TEXTS) {
  const ids = new Set(fresh.map(t => t.id));
  return [...fresh, ...archive.filter(t => !ids.has(t.id))].slice(0, keep);
}

// Alternate between media (newest of each first), so one paywalled source can't block a niche.
export function interleave(list) {
  const by = new Map();
  for (const i of list) { if (!by.has(i.medium)) by.set(i.medium, []); by.get(i.medium).push(i); }
  const out = [];
  for (let k = 0; out.length < list.length; k++) for (const arr of by.values()) if (arr[k]) out.push(arr[k]);
  return out;
}

// Bytes -> text in the charset the server or the document declares (Golem sends ISO-8859-1).
export function decodeBytes(bytes, contentType = '') {
  let cs = (contentType.match(/charset=([\w-]+)/i) || [])[1];
  if (!cs) {
    const head = new TextDecoder('latin1').decode(bytes.slice(0, 1024));
    cs = (head.match(/encoding=["']([\w-]+)["']/i) || head.match(/<meta[^>]+charset=["']?([\w-]+)/i) || [])[1];
  }
  try { return new TextDecoder(cs || 'utf-8').decode(bytes); }
  catch (_) { return new TextDecoder('utf-8').decode(bytes); }
}
