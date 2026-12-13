// src/components/search/SearchMegaMenu.jsx
// Search panel that drops down from the header: instant results for dishes, pages and articles,
// in Persian / Arabic / English, with category, price, best-seller and sort filters.
import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { FiSearch, FiX, FiPlus, FiClock, FiSliders, FiArrowUpRight, FiTrendingUp } from 'react-icons/fi';
import { MdMenuBook, MdArticle, MdInfo, MdPhoneInTalk, MdWorkOutline, MdIcecream, MdRestaurant, MdEventSeat, MdPhotoLibrary } from 'react-icons/md';
import { useAllDishes } from '../../hooks/useAllDishes';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import { getDishImageUrl, PLACEHOLDER_IMAGE } from '../../services/dishService';
import { getLocalDesserts } from '../../data/dessertsContent';
import PriceTag from '../menu/PriceTag';
import { buildIndex, searchDishes, matchesKeywords, highlightParts } from '../../lib/search';

const API_URL = import.meta.env.VITE_API_URL || '';
const BEST_CODES = ['0018', '0029', '0010', '0064']; // same list the menu page uses for "best sellers"
const CATEGORY_KEYS = ['main', 'combo', 'breakfast', 'appetizer', 'drinks', 'dessert'];
const RECENT_KEY = 'kd_recent_searches';
const MAX_SHOWN = 30;

const PAGES = [
  { key: 'menu', icon: MdMenuBook, href: '/', words: ['menu', 'food', 'order', 'منو', 'غذا', 'سفارش', 'القائمة', 'قائمة', 'طعام', 'طلب'] },
  { key: 'restaurant', icon: MdRestaurant, href: '/restaurant', words: ['restaurant', 'iranian restaurant', 'vip', 'atmosphere', 'رستوران', 'ایرانیان', 'ایرانیان رستورانت', 'مطعم', 'المطعم الايراني'] },
  { key: 'reservation', icon: MdEventSeat, href: '/reservation', words: ['reservation', 'reserve', 'book', 'booking', 'table', 'vip', 'order online', 'delivery', 'talabat', 'snoonu', 'keeta', 'رزرو', 'رزرویشن', 'میز', 'سفارش آنلاین', 'دلیوری', 'طلبات', 'اسنونو', 'کیتا', 'حجز', 'طاولة', 'طلب', 'توصيل', 'سنونو', 'كيتا'] },
  { key: 'gallery', icon: MdPhotoLibrary, href: '/gallery', words: ['gallery', 'photos', 'pictures', 'images', 'vip room', 'گالری', 'عکس', 'تصاویر', 'فضای رستوران', 'معرض', 'صور', 'غرفة'] },
  { key: 'articles', icon: MdArticle, href: '/articles', words: ['articles', 'blog', 'stories', 'recipes', 'مقاله', 'مقالات', 'مطالب', 'داستان', 'مطالب خواندنی', 'قصص', 'وصفات'] },
  { key: 'about', icon: MdInfo, href: '/about', words: ['about', 'about us', 'story', 'درباره', 'درباره ما', 'من نحن', 'عن المطعم'] },
  { key: 'contact', icon: MdPhoneInTalk, href: '/contact', words: ['contact', 'phone', 'call', 'address', 'location', 'map', 'hours', 'opening', 'directions', 'تماس', 'آدرس', 'تلفن', 'ساعت', 'موقعیت', 'نقشه', 'اتصل', 'عنوان', 'موقع', 'هاتف', 'ساعات', 'خريطة'] },
  { key: 'careers', icon: MdWorkOutline, href: '/careers', words: ['careers', 'jobs', 'job', 'work', 'hiring', 'vacancy', 'فرصت شغلی', 'فرصت های شغلی', 'استخدام', 'کار', 'وظائف', 'توظيف', 'عمل'] },
  { key: 'dessertArticle', icon: MdIcecream, href: '/articles/best-ice-cream-qatar-bastani-faloodeh', words: ['ice cream', 'bastani', 'faloodeh', 'persian ice cream', 'بستنی', 'فالوده', 'بستنی سنتی', 'بوظة', 'فالودة', 'آيس كريم'] },
];

function readRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.isArray(arr) ? arr.slice(0, 6) : [];
  } catch {
    return [];
  }
}
function writeRecent(list) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify(list.slice(0, 6))); } catch { /* storage can be blocked */ }
}

function Marked({ text, alts, markClass }) {
  const parts = useMemo(() => highlightParts(text, alts), [text, alts]);
  return parts.map((p, i) => (p.hit ? <mark key={i} className={markClass}>{p.text}</mark> : <span key={i}>{p.text}</span>));
}

export default function SearchMegaMenu({ open, onClose }) {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const isDark = theme === 'dark';
  const lang = (i18n.language || 'en').slice(0, 2);
  const isRtl = lang === 'fa' || lang === 'ar';

  const { dishes, loading } = useAllDishes({ enabled: open });
  const inputRef = useRef(null);
  const listRef = useRef(null);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [onlyBest, setOnlyBest] = useState(false);
  const [sort, setSort] = useState('relevance');
  const [maxPrice, setMaxPrice] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState(readRecent);
  const [articles, setArticles] = useState([]);
  const articlesLoaded = useRef(false);

  // ---- dishes: server dishes, plus the 2 local desserts when the database has none ----
  const sourceDishes = useMemo(() => {
    const hasDessert = dishes.some((d) => d.category === 'dessert');
    return hasDessert ? dishes : [...dishes, ...getLocalDesserts(lang)];
  }, [dishes, lang]);

  const index = useMemo(() => buildIndex(sourceDishes), [sourceDishes]);
  const priceCeil = useMemo(() => {
    const max = Math.max(0, ...sourceDishes.map((d) => (typeof d.price === 'number' ? d.price : 0)));
    return Math.max(10, Math.ceil(max / 5) * 5);
  }, [sourceDishes]);

  // ---- articles are loaded once, the first time the panel opens ----
  useEffect(() => {
    if (!open || articlesLoaded.current) return;
    articlesLoaded.current = true;
    axios.get(`${API_URL}/api/articles?limit=100`)
      .then((res) => setArticles(Array.isArray(res.data) ? res.data : (res.data?.articles || [])))
      .catch(() => { /* search keeps working without articles */ });
  }, [open]);

  // ---- open / close housekeeping ----
  useEffect(() => {
    if (!open) return undefined;
    setActive(0);
    const id = setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    if (window.matchMedia('(max-width: 767px)').matches) document.body.style.overflow = 'hidden';
    return () => {
      clearTimeout(id);
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  // ---- results ----
  const { results, alts } = useMemo(
    () => searchDishes(index, query, { category, onlyBest, bestCodes: BEST_CODES, maxPrice, sort }),
    [index, query, category, onlyBest, maxPrice, sort]
  );
  const shown = results.slice(0, MAX_SHOWN);

  // how many dishes each category would have (ignoring the category filter itself)
  const counts = useMemo(() => {
    const base = searchDishes(index, query, { category: 'all', onlyBest, bestCodes: BEST_CODES, maxPrice, sort: 'relevance' }).results;
    const c = { all: base.length };
    CATEGORY_KEYS.forEach((k) => { c[k] = base.filter((r) => r.dish.category === k).length; });
    return c;
  }, [index, query, onlyBest, maxPrice]);

  const pageHits = useMemo(
    () => (query.trim() ? PAGES.filter((p) => matchesKeywords([...p.words, t(`searchPro.pages.${p.key}`)], query)) : []),
    [query, t]
  );
  const articleHits = useMemo(() => {
    if (!query.trim()) return [];
    return articles
      .filter((a) => matchesKeywords(
        ['fa', 'ar', 'en'].flatMap((l) => [a.title?.[l], a.excerpt?.[l]]).filter(Boolean),
        query
      ))
      .slice(0, 4);
  }, [articles, query]);

  useEffect(() => { setActive(0); }, [query, category, onlyBest, maxPrice, sort]);
  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const remember = useCallback((q) => {
    const clean = q.trim();
    if (clean.length < 2) return;
    const next = [clean, ...readRecent().filter((r) => r !== clean)];
    writeRecent(next);
    setRecent(next.slice(0, 6));
  }, []);

  const go = useCallback((href) => {
    remember(query);
    onClose();
    navigate(href);
  }, [navigate, onClose, query, remember]);

  const openDish = useCallback((dish) => go(`/?highlight=${encodeURIComponent(dish._id)}`), [go]);

  const onInputKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, Math.max(shown.length - 1, 0))); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      if (shown[active]) openDish(shown[active].dish);
      else if (pageHits[0]) go(pageHits[0].href);
    }
  };

  const resetFilters = () => { setCategory('all'); setOnlyBest(false); setMaxPrice(null); setSort('relevance'); };
  const filtersActive = category !== 'all' || onlyBest || maxPrice !== null || sort !== 'relevance';
  const suggestions = t('searchPro.suggestions', { returnObjects: true });
  const suggestionList = Array.isArray(suggestions) ? suggestions : [];
  const hasQuery = query.trim().length > 0;

  // ---- look ----
  const panelBg = isDark ? 'bg-[#1C1C1C] border-[#FFD700]/25' : 'bg-[#FFF8F0] border-[#D32F2F]/20';
  const text = isDark ? 'text-[#F7F0E6]' : 'text-[#1A1A1A]';
  const muted = isDark ? 'text-gray-300' : 'text-[#3A3A3A]';
  const accent = isDark ? 'text-[#FFD700]' : 'text-[#D32F2F]';
  const accentBg = isDark ? 'bg-[#FFD700] text-black' : 'bg-[#D32F2F] text-white';
  const chip = isDark ? 'bg-white/5 hover:bg-white/10 text-gray-200 border-white/10' : 'bg-white hover:bg-gray-50 text-gray-700 border-[#E8DDD0]';
  const rowHover = isDark ? 'hover:bg-white/5' : 'hover:bg-white';
  const rowActive = isDark ? 'bg-white/10 ring-1 ring-[#FFD700]/40' : 'bg-white ring-1 ring-[#D32F2F]/30 shadow-sm';
  const field = isDark ? 'bg-white/5 border-white/10 text-white placeholder:text-gray-500' : 'bg-white border-[#E8DDD0] text-gray-900 placeholder:text-gray-400';
  const markClass = isDark ? 'bg-[#FFD700]/30 text-inherit rounded-sm px-0.5' : 'bg-[#D32F2F]/15 text-inherit rounded-sm px-0.5';

  const catLabel = (k) => (k === 'all' ? t('menu.categories.all') : k === 'dessert' ? t('dessert') : t(`menu.categories.${k}`));
  const otherNames = (dish) => ['fa', 'ar', 'en'].filter((l) => l !== lang).map((l) => dish.name?.[l]).filter(Boolean).join(' · ');

  const FilterBlock = (
    <div className="space-y-5">
      <div>
        <p className={`text-xs font-bold mb-2 ${muted}`}>{t('searchPro.category')}</p>
        <div className="flex flex-wrap md:flex-col gap-1.5">
          {['all', ...CATEGORY_KEYS].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setCategory(k)}
              disabled={k !== 'all' && counts[k] === 0 && category !== k}
              className={`flex items-center justify-between gap-3 px-3 py-1.5 rounded-xl text-sm border transition-colors disabled:opacity-35 disabled:cursor-not-allowed ${
                category === k ? `${accentBg} border-transparent font-bold` : chip
              }`}
            >
              <span>{catLabel(k)}</span>
              <span className={`text-[11px] tabular-nums ${category === k ? 'opacity-80' : muted}`}>{counts[k]}</span>
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setOnlyBest((v) => !v)}
        aria-pressed={onlyBest}
        className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm border transition-colors ${onlyBest ? `${accentBg} border-transparent font-bold` : chip}`}
      >
        <FiTrendingUp size={15} /> {t('menu.bestSellers')}
      </button>

      <div>
        <div className="flex items-center justify-between mb-2">
          <p className={`text-xs font-bold ${muted}`}>{t('searchPro.maxPrice')}</p>
          <span className={`text-xs font-bold tabular-nums ${accent}`}>{maxPrice === null ? t('searchPro.any') : `≤ ${maxPrice} QR`}</span>
        </div>
        <input
          type="range"
          min={5}
          max={priceCeil}
          step={5}
          value={maxPrice ?? priceCeil}
          onChange={(e) => { const v = Number(e.target.value); setMaxPrice(v >= priceCeil ? null : v); }}
          aria-label={t('searchPro.maxPrice')}
          className="w-full accent-[#D32F2F] dark:accent-[#FFD700]"
        />
      </div>

      <div>
        <p className={`text-xs font-bold mb-2 ${muted}`}>{t('searchPro.sortBy')}</p>
        <div className="grid grid-cols-3 md:grid-cols-1 gap-1.5">
          {['relevance', 'priceLow', 'priceHigh'].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSort(s)}
              className={`px-2 py-1.5 rounded-xl text-xs md:text-sm border transition-colors ${sort === s ? `${accentBg} border-transparent font-bold` : chip}`}
            >
              {t(`searchPro.sort.${s}`)}
            </button>
          ))}
        </div>
      </div>

      {filtersActive && (
        <button type="button" onClick={resetFilters} className={`text-xs font-bold underline underline-offset-4 ${accent}`}>
          {t('searchPro.reset')}
        </button>
      )}
    </div>
  );

  const node = (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="search-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[36] bg-black/60 backdrop-blur-[2px]"
            aria-hidden="true"
          />
          <motion.div
            key="search-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t('searchPro.button')}
            dir={isRtl ? 'rtl' : 'ltr'}
            initial={{ opacity: 0, y: -14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={`fixed z-[39] inset-x-0 top-[var(--header-h)] bottom-[var(--bottom-bar-h)] md:bottom-auto md:inset-x-4 lg:inset-x-0 md:mx-auto md:max-w-5xl md:max-h-[calc(100vh-var(--header-h)-var(--bottom-bar-h)-1rem)] md:rounded-b-3xl border-b md:border ${panelBg} shadow-2xl flex flex-col overflow-hidden`}
          >
            {/* search field */}
            <div className="p-3 sm:p-4 pb-2">
              <div className="flex items-center gap-2">
                <div className={`flex items-center gap-2 flex-1 min-w-0 px-3 rounded-2xl border focus-within:ring-2 ${isDark ? 'focus-within:ring-[#FFD700]/50' : 'focus-within:ring-[#D32F2F]/40'} ${field}`}>
                  <FiSearch size={20} className={`shrink-0 ${accent}`} />
                  <input
                    ref={inputRef}
                    type="search"
                    role="combobox"
                    aria-expanded="true"
                    aria-controls="search-results"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onKeyDown={onInputKey}
                    onBlur={() => remember(query)}
                    placeholder={t('searchPro.placeholder')}
                    className="flex-1 min-w-0 bg-transparent outline-none py-3 text-base [&::-webkit-search-cancel-button]:hidden"
                  />
                  {query && (
                    <button type="button" onClick={() => { setQuery(''); inputRef.current?.focus(); }} aria-label={t('searchPro.clear')} className={`p-1 rounded-full ${muted} hover:opacity-70`}>
                      <FiX size={18} />
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen((v) => !v)}
                  aria-expanded={filtersOpen}
                  aria-label={t('searchPro.filters')}
                  className={`md:hidden relative shrink-0 p-3 rounded-2xl border ${filtersOpen ? `${accentBg} border-transparent` : chip}`}
                >
                  <FiSliders size={18} />
                  {filtersActive && <span className="absolute -top-1 -end-1 w-3 h-3 rounded-full bg-green-500 border-2 border-white dark:border-[#1C1C1C]" />}
                </button>
                <button type="button" onClick={onClose} aria-label={t('searchPro.close')} className={`shrink-0 p-3 rounded-2xl border ${chip}`}>
                  <FiX size={18} />
                </button>
              </div>

              {/* mobile: category chips + collapsible filters */}
              <div className="md:hidden mt-2.5">
                <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-3 px-3 scrollbar-hide">
                  {['all', ...CATEGORY_KEYS].map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setCategory(k)}
                      className={`shrink-0 px-3 py-1.5 rounded-full text-xs border whitespace-nowrap ${category === k ? `${accentBg} border-transparent font-bold` : chip}`}
                    >
                      {catLabel(k)} <span className="opacity-70 tabular-nums">{counts[k]}</span>
                    </button>
                  ))}
                </div>
                {filtersOpen && <div className={`mt-2 p-3 rounded-2xl border ${isDark ? 'border-white/10 bg-white/5' : 'border-[#E8DDD0] bg-white'}`}>
                  <div className="space-y-4">
                    <button type="button" onClick={() => setOnlyBest((v) => !v)} aria-pressed={onlyBest} className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm border ${onlyBest ? `${accentBg} border-transparent font-bold` : chip}`}>
                      <FiTrendingUp size={15} /> {t('menu.bestSellers')}
                    </button>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <p className={`text-xs font-bold ${muted}`}>{t('searchPro.maxPrice')}</p>
                        <span className={`text-xs font-bold tabular-nums ${accent}`}>{maxPrice === null ? t('searchPro.any') : `≤ ${maxPrice} QR`}</span>
                      </div>
                      <input type="range" min={5} max={priceCeil} step={5} value={maxPrice ?? priceCeil} onChange={(e) => { const v = Number(e.target.value); setMaxPrice(v >= priceCeil ? null : v); }} aria-label={t('searchPro.maxPrice')} className="w-full accent-[#D32F2F] dark:accent-[#FFD700]" />
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {['relevance', 'priceLow', 'priceHigh'].map((s) => (
                        <button key={s} type="button" onClick={() => setSort(s)} className={`px-2 py-1.5 rounded-xl text-xs border ${sort === s ? `${accentBg} border-transparent font-bold` : chip}`}>{t(`searchPro.sort.${s}`)}</button>
                      ))}
                    </div>
                    {filtersActive && <button type="button" onClick={resetFilters} className={`text-xs font-bold underline underline-offset-4 ${accent}`}>{t('searchPro.reset')}</button>}
                  </div>
                </div>}
              </div>
            </div>

            {/* body */}
            <div className="flex-1 min-h-0 grid md:grid-cols-[230px_1fr]">
              <aside className={`hidden md:block overflow-y-auto p-4 border-e ${isDark ? 'border-white/10' : 'border-[#E8DDD0]'}`}>
                {FilterBlock}
              </aside>

              <div ref={listRef} id="search-results" role="listbox" className="overflow-y-auto p-3 sm:p-4 space-y-4 overscroll-contain">
                {/* empty query: recent + suggestions */}
                {!hasQuery && (
                  <div className="space-y-4">
                    {recent.length > 0 && (
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className={`text-xs font-bold flex items-center gap-1.5 ${muted}`}><FiClock size={13} /> {t('searchPro.recent')}</p>
                          <button type="button" onClick={() => { writeRecent([]); setRecent([]); }} className={`text-xs underline underline-offset-4 ${muted}`}>{t('searchPro.clearRecent')}</button>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {recent.map((r) => (
                            <button key={r} type="button" onClick={() => setQuery(r)} className={`px-3 py-1.5 rounded-full text-sm border ${chip}`}>{r}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    {suggestionList.length > 0 && (
                      <div>
                        <p className={`text-xs font-bold mb-2 ${muted}`}>{t('searchPro.suggestionsTitle')}</p>
                        <div className="flex flex-wrap gap-1.5">
                          {suggestionList.map((s) => (
                            <button key={s} type="button" onClick={() => setQuery(s)} className={`px-3 py-1.5 rounded-full text-sm border ${chip}`}>{s}</button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* pages and articles */}
                {(pageHits.length > 0 || articleHits.length > 0) && (
                  <div>
                    <p className={`text-xs font-bold mb-2 ${muted}`}>{t('searchPro.pagesAndArticles')}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {pageHits.map(({ key, icon: Icon, href }) => (
                        <button key={key} type="button" onClick={() => go(href)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border ${chip}`}>
                          <Icon size={16} className={accent} /> {t(`searchPro.pages.${key}`)}
                        </button>
                      ))}
                      {articleHits.map((a) => (
                        <button key={a.slug} type="button" onClick={() => go(`/articles/${a.slug}`)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border max-w-full ${chip}`}>
                          <MdArticle size={16} className={`shrink-0 ${accent}`} />
                          <span className="truncate">{a.title?.[lang] || a.title?.en}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* dishes */}
                {loading && sourceDishes.length === 0 ? (
                  <div className="space-y-2" aria-busy="true">
                    {[1, 2, 3, 4].map((i) => <div key={i} className={`h-[76px] rounded-2xl animate-pulse ${isDark ? 'bg-white/5' : 'bg-black/5'}`} />)}
                  </div>
                ) : (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className={`text-xs font-bold ${muted}`}>
                        {t('searchPro.dishes')} · {t('searchPro.count', { count: results.length })}
                      </p>
                      <p className={`hidden lg:block text-[11px] ${muted}`}>{t('searchPro.hint')}</p>
                    </div>

                    {shown.length === 0 ? (
                      <div className={`text-center py-10 px-4 rounded-2xl border-2 border-dashed ${isDark ? 'border-white/10' : 'border-[#E8DDD0]'}`}>
                        <FiSearch size={28} className={`mx-auto mb-2 ${muted}`} />
                        <p className={`font-bold ${text}`}>{t('searchPro.noResults')}</p>
                        <p className={`text-sm mt-1 ${muted}`}>{t('searchPro.tryAnother')}</p>
                        {filtersActive && <button type="button" onClick={resetFilters} className={`mt-3 px-4 py-2 rounded-xl text-sm font-bold ${accentBg}`}>{t('searchPro.reset')}</button>}
                      </div>
                    ) : (
                      <ul className="grid gap-2 grid-cols-[minmax(0,1fr)] lg:grid-cols-2">
                        {shown.map(({ dish }, i) => {
                          const name = dish.name?.[lang] || dish.name?.en || '';
                          const others = otherNames(dish);
                          const isActive = i === active;
                          return (
                            <li key={dish._id} data-idx={i} role="option" aria-selected={isActive} className="min-w-0">
                              <div
                                onClick={() => openDish(dish)}
                                onMouseEnter={() => setActive(i)}
                                className={`flex items-center gap-3 p-2 rounded-2xl cursor-pointer transition-colors ${isActive ? rowActive : rowHover}`}
                              >
                                <img
                                  src={getDishImageUrl(dish) || PLACEHOLDER_IMAGE}
                                  alt=""
                                  width="60"
                                  height="60"
                                  loading="lazy"
                                  decoding="async"
                                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                                  className="w-[60px] h-[60px] rounded-xl object-cover shrink-0 bg-black/10"
                                />
                                <div className="flex-1 min-w-0">
                                  <p className={`font-extrabold text-base leading-snug truncate ${text}`}>
                                    <Marked text={name} alts={alts} markClass={markClass} />
                                  </p>
                                  {others && <p className={`text-xs font-semibold truncate ${muted}`}>{others}</p>}
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${isDark ? 'bg-white/10 text-gray-300' : 'bg-black/5 text-gray-600'}`}>{catLabel(dish.category)}</span>
                                    {BEST_CODES.includes(dish.code) && <span className="text-[10px]" title={t('menu.bestSellers')}>🍴</span>}
                                  </div>
                                </div>
                                <div className="shrink-0 flex flex-col items-end gap-1.5">
                                  <PriceTag dish={dish} isDark={isDark} priceClass="text-base tabular-nums" oldClass="text-xs tabular-nums" />
                                  <button
                                    type="button"
                                    aria-label={t('menu.addToCart')}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      addItem({ _id: dish._id, code: dish.code, name: dish.name, price: dish.price, images: dish.images, category: dish.category });
                                    }}
                                    className={`flex items-center justify-center w-8 h-8 rounded-full transition-transform hover:scale-110 active:scale-95 ${accentBg}`}
                                  >
                                    <FiPlus size={16} />
                                  </button>
                                </div>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}

                    {results.length > MAX_SHOWN && (
                      <p className={`text-center text-xs mt-3 ${muted}`}>{t('searchPro.refine', { count: results.length - MAX_SHOWN })}</p>
                    )}

                    <div className="flex justify-center mt-4">
                      <button
                        type="button"
                        onClick={() => go(hasQuery ? `/menu?search=${encodeURIComponent(query.trim())}` : '/')}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-bold border ${chip}`}
                      >
                        {t('searchPro.seeAll')} <FiArrowUpRight size={15} className={isRtl ? '-scale-x-100' : ''} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return typeof document === 'undefined' ? null : createPortal(node, document.body);
}
