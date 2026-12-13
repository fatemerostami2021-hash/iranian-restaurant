// src/lib/search.js
// Menu / site search that understands Persian, Arabic and English together.
//  - normalises Persian/Arabic letter variants (ي→ی, ك→ک, أ→ا ...), digits, diacritics, ZWNJ
//  - a small synonym table so "chicken" finds "مرغ" and "دجاج" (and the other way round)
//  - every dish is searched in all 3 languages (name + description), whatever language the site is in
//  - tiny typo tolerance when nothing matches

const CHAR_MAP = {
  'ي': 'ی', 'ى': 'ی', 'ئ': 'ی', 'ی': 'ی',
  'ك': 'ک', 'ک': 'ک',
  'ة': 'ه', 'ۀ': 'ه', 'ە': 'ه',
  'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا',
  'ؤ': 'و',
  '\u200c': ' ', '\u200d': '', '\u200f': '', '\u200e': '', '\u0640': '',
};

function normChar(ch) {
  if (CHAR_MAP[ch] !== undefined) return CHAR_MAP[ch];
  const code = ch.charCodeAt(0);
  if (code >= 0x064b && code <= 0x065f) return '';        // Arabic diacritics
  if (code === 0x0670) return '';
  if (code >= 0x06f0 && code <= 0x06f9) return String(code - 0x06f0); // Persian digits
  if (code >= 0x0660 && code <= 0x0669) return String(code - 0x0660); // Arabic digits
  if (code < 128) return ch.toLowerCase();
  return ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function normalize(str) {
  if (str === null || str === undefined) return '';
  let out = '';
  for (const ch of String(str)) out += normChar(ch);
  return out.replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
}

export function tokenize(str) {
  const n = normalize(str);
  return n ? n.split(' ') : [];
}

// ---------- synonyms (fa / ar / en in one group) ----------
const RAW_GROUPS = [
  ['kebab', 'kabab', 'kabob', 'kebap', 'کباب', 'کبابی', 'كباب', 'مشاوي', 'مشوي', 'grill', 'گریل', 'مشوی', 'جريل'],
  ['rice', 'polo', 'chelo', 'berenj', 'برنج', 'پلو', 'چلو', 'رز', 'أرز', 'ارز'],
  ['chicken', 'morgh', 'joojeh', 'jujeh', 'مرغ', 'جوجه', 'دجاج', 'فراخ', 'فروج'],
  ['lamb', 'mutton', 'gosfand', 'بره', 'گوسفند', 'گوسفندی', 'لحم', 'غنم', 'ضان', 'خروف', 'ریش', 'ريش'],
  ['beef', 'cow', 'گاو', 'گوساله', 'بقر', 'عجل'],
  ['kofta', 'kubideh', 'koobideh', 'kobideh', 'کوفته', 'کوبیده', 'كفتة', 'كفته', 'كوبيدة', 'کباب کوبیده'],
  ['barg', 'برگ', 'برق'],
  ['bread', 'nan', 'naan', 'نان', 'خبز', 'تنوری', 'tandoor', 'تندور'],
  ['breakfast', 'sobhane', 'صبحانه', 'فطور', 'افطار', 'إفطار', 'فطوره'],
  ['dessert', 'sweet', 'دسر', 'شیرینی', 'حلويات', 'حلو', 'حلوى', 'حلويه'],
  ['ice cream', 'icecream', 'bastani', 'بستنی', 'بوظة', 'بوظه', 'ايس كريم', 'آیس کریم', 'ایس کریم', 'بوظه'],
  ['faloodeh', 'falooda', 'faludeh', 'فالوده', 'فالودة', 'فالوذج'],
  ['drink', 'drinks', 'beverage', 'beverages', 'نوشیدنی', 'نوشیدنیها', 'مشروب', 'مشروبات'],
  ['doogh', 'dough', 'دوغ', 'لبن', 'leben', 'laban'],
  ['tea', 'chai', 'چای', 'شاي', 'شاهي', 'چایی'],
  ['soup', 'ash', 'آش', 'اش', 'سوپ', 'شوربة', 'شوربه', 'حساء'],
  ['salad', 'سالاد', 'سلطة', 'سلطه', 'shirazi', 'شیرازی', 'شيرازي'],
  ['hummus', 'humus', 'hommos', 'حمص', 'حمس'],
  ['fries', 'french fries', 'potato', 'سیب زمینی', 'سيب زميني', 'بطاطس', 'بطاطا', 'سیب'],
  ['yogurt', 'yoghurt', 'mast', 'ماست', 'زبادي', 'لبن زبادي', 'خیار', 'cucumber', 'خيار'],
  ['liver', 'جگر', 'كبدة', 'كبده', 'کبد'],
  ['cheese', 'panir', 'پنیر', 'جبن', 'جبنه', 'جبنة'],
  ['egg', 'eggs', 'omelette', 'تخم مرغ', 'تخم', 'بيض', 'نیمرو', 'اومت', 'عجة'],
  ['foul', 'ful', 'فول', 'فاصوليا'],
  ['tray', 'platter', 'combo', 'سینی', 'سيني', 'صينية', 'صواني', 'كومبو', 'کمبو', 'سینی ها'],
  ['saffron', 'zafaran', 'زعفران', 'زعفرانی', 'زعفراني'],
  ['water', 'اب', 'آب', 'ماء', 'میاه', 'مياه'],
  ['soda', 'cola', 'pepsi', 'نوشابه', 'مشروب غازي', 'غازي', 'كولا', 'سودا'],
  ['spicy', 'hot', 'تند', 'حار', 'حارة'],
  ['vegetarian', 'veg', 'گیاهی', 'نباتي', 'نباتی'],
];

const GROUPS = RAW_GROUPS.map((g) => g.map(normalize).filter(Boolean));

function expandToken(tok) {
  const alts = new Set([tok]);
  if (tok.startsWith('ال') && tok.length > 4) alts.add(tok.slice(2)); // Arabic "al-"
  if (tok.length < 2) return [...alts];
  for (const group of GROUPS) {
    const hit = group.some((term) => term === tok || (tok.length >= 3 && term.startsWith(tok)));
    if (hit) group.forEach((term) => alts.add(term));
  }
  return [...alts];
}

// ---------- categories ----------
const CATEGORY_TERMS = {
  breakfast: ['breakfast', 'صبحانه', 'فطور', 'افطار'],
  main: ['main', 'main dishes', 'غذای اصلی', 'غذا', 'وجبات رئيسيه', 'الوجبات الرئيسيه', 'وجبه'],
  combo: ['combo', 'platter', 'tray', 'سینی', 'سینی ها', 'صواني', 'الصواني'],
  appetizer: ['appetizer', 'appetizers', 'starter', 'پیش غذا', 'پیش‌غذا', 'مقبلات', 'المقبلات'],
  drinks: ['drinks', 'beverages', 'drink', 'نوشیدنی', 'مشروبات', 'المشروبات'],
  dessert: ['dessert', 'desserts', 'دسر', 'دسرها', 'حلويات', 'الحلويات'],
};
const CATEGORY_NORM = Object.fromEntries(
  Object.entries(CATEGORY_TERMS).map(([k, v]) => [k, v.map(normalize).join(' ')])
);

// ---------- index ----------
const pick = (obj, l) => (obj && typeof obj === 'object' ? obj[l] : '') || '';

export function buildIndex(dishes) {
  return dishes.map((dish) => {
    const names = ['fa', 'ar', 'en'].map((l) => normalize(pick(dish.name, l))).filter(Boolean);
    const rawDesc = typeof dish.description === 'string'
      ? dish.description
      : ['fa', 'ar', 'en'].map((l) => pick(dish.description, l)).join(' ');
    return {
      dish,
      names,
      nameWords: names.join(' ').split(' ').filter(Boolean),
      desc: normalize(rawDesc),
      code: normalize(dish.code || ''),
      cat: CATEGORY_NORM[dish.category] || '',
    };
  });
}

function scoreToken(entry, alts, fuzzyOnly = false) {
  let best = 0;
  alts.forEach((alt, i) => {
    const penalty = i === 0 ? 1 : 0.8;
    let s = 0;
    for (const n of entry.names) {
      if (n === alt) s = Math.max(s, 120);
      else if (n.startsWith(alt)) s = Math.max(s, 100);
      else if (entry.nameWords.some((w) => w.startsWith(alt)) && n.includes(alt)) s = Math.max(s, 70);
      else if (n.includes(alt)) s = Math.max(s, 45);
    }
    if (entry.code && entry.code === alt) s = Math.max(s, 90);
    if (alt.length >= 2 && entry.desc.includes(alt)) s = Math.max(s, 18);
    if (alt.length >= 3 && entry.cat.includes(alt)) s = Math.max(s, 12);
    best = Math.max(best, s * penalty);
  });
  if (best === 0 && fuzzyOnly) {
    const tok = alts[0];
    if (tok.length >= 4) {
      const limit = tok.length >= 7 ? 2 : 1;
      if (entry.nameWords.some((w) => w.length >= 3 && lev(w, tok) <= limit)) best = 20;
    }
  }
  return best;
}

function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
  }
  return dp[a.length][b.length];
}

export function searchDishes(index, query, opts = {}) {
  const { category = 'all', onlyBest = false, bestCodes = [], maxPrice = null, sort = 'relevance' } = opts;
  const tokens = tokenize(query);
  const alts = tokens.map(expandToken);

  const base = index.filter(({ dish }) => {
    if (category !== 'all' && dish.category !== category) return false;
    if (onlyBest && !bestCodes.includes(dish.code)) return false;
    if (maxPrice !== null && typeof dish.price === 'number' && dish.price > maxPrice) return false;
    return true;
  });

  const run = (fuzzy) => {
    const out = [];
    for (const entry of base) {
      let total = 0;
      let ok = true;
      for (const a of alts) {
        const s = scoreToken(entry, a, fuzzy);
        if (s === 0) { ok = false; break; }
        total += s;
      }
      if (ok) out.push({ ...entry, score: total });
    }
    return out;
  };

  let results = tokens.length ? run(false) : base.map((e) => ({ ...e, score: 0 }));
  if (tokens.length && results.length === 0) results = run(true);

  if (sort === 'priceLow') results.sort((a, b) => (a.dish.price ?? 0) - (b.dish.price ?? 0));
  else if (sort === 'priceHigh') results.sort((a, b) => (b.dish.price ?? 0) - (a.dish.price ?? 0));
  else if (tokens.length) results.sort((a, b) => b.score - a.score);

  return { results, tokens, alts };
}

// ---------- static pages / articles ----------
export function matchesKeywords(keywords, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return false;
  const hay = keywords.map(normalize).join(' | ');
  return tokens.every((tok) => expandToken(tok).some((alt) => hay.includes(alt)));
}

// ---------- highlight ----------
// Splits `text` into [{ text, hit }] so the matching letters can be marked.
export function highlightParts(text, alts) {
  const str = String(text || '');
  if (!str || !alts?.length) return [{ text: str, hit: false }];

  let folded = '';
  const map = [];
  [...str].forEach((ch, i) => {
    const n = normChar(ch);
    for (let k = 0; k < n.length; k++) { folded += n[k]; map.push(i); }
  });

  const marks = new Array(str.length).fill(false);
  const flat = [...new Set(alts.flat())].filter((a) => a && a.length >= 2);
  flat.forEach((alt) => {
    let from = 0;
    while (from <= folded.length) {
      const at = folded.indexOf(alt, from);
      if (at === -1) break;
      for (let k = at; k < at + alt.length; k++) marks[map[k]] = true;
      from = at + alt.length;
    }
  });

  const parts = [];
  let cur = '';
  let curHit = marks[0];
  [...str].forEach((ch, i) => {
    if (marks[i] !== curHit && cur) { parts.push({ text: cur, hit: curHit }); cur = ''; }
    curHit = marks[i];
    cur += ch;
  });
  if (cur) parts.push({ text: cur, hit: curHit });
  return parts;
}
