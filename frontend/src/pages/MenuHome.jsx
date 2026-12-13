// src/pages/MenuHome.jsx
// The first page of the site: only the menu. A sticky category bar on top, then one section per category.
// Supports  /?category=main  (scroll to that section)  and  /?highlight=<dishId>  (scroll to + highlight a dish,
// used by the search panel).
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useSearchParams } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';
import { motion, useReducedMotion } from 'framer-motion';
import { useAllDishes } from '../hooks/useAllDishes';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import DishCard from '../components/menu/DishCard';
import QuickViewModal from '../components/menu/QuickViewModal';
import DessertArticleCard from '../components/desserts/DessertArticleCard';
import { getLocalDesserts } from '../data/dessertsContent';

const CATEGORY_ORDER = ['main', 'combo', 'breakfast', 'appetizer', 'drinks', 'dessert'];

export default function MenuHome() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const { cart, totalPrice } = useCart();
  const isDark = theme === 'dark';
  const lang = (i18n.language || 'en').slice(0, 2);
  const reduce = useReducedMotion();
  const isRtl = lang === 'fa' || lang === 'ar';
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');
  const urlCategory = searchParams.get('category');

  const { dishes, loading, error } = useAllDishes();
  const [quickViewDish, setQuickViewDish] = useState(null);
  const [activeKey, setActiveKey] = useState(CATEGORY_ORDER[0]);
  const barRef = useRef(null);
  const handled = useRef('');
  const cartCount = cart.reduce((n, item) => n + item.quantity, 0);

  const sections = useMemo(() => {
    return CATEGORY_ORDER.map((key) => {
      let items = dishes.filter((d) => d.category === key);
      // same fallback the old menu page used: show the 2 local desserts when the database has none
      if (key === 'dessert' && items.length === 0 && !loading) items = getLocalDesserts(lang);
      return { key, items };
    }).filter((s) => s.items.length > 0);
  }, [dishes, loading, lang]);

  const label = (k) => (k === 'dessert' ? t('dessert') : t(`menu.categories.${k}`));

  // scroll to ?category= / ?highlight= once the dishes are on screen
  useEffect(() => {
    if (loading || sections.length === 0) return;
    const stamp = `${urlCategory || ''}|${highlightId || ''}`;
    if (stamp === '|' || handled.current === stamp) return;
    handled.current = stamp;
    const id = setTimeout(() => {
      if (highlightId) {
        document.getElementById(`dish-${highlightId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else if (urlCategory) {
        document.getElementById(`cat-${urlCategory}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
    return () => clearTimeout(id);
  }, [loading, sections.length, urlCategory, highlightId]);

  // highlight the chip of the section that is on screen
  useEffect(() => {
    if (sections.length === 0) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => { if (e.isIntersecting) setActiveKey(e.target.dataset.cat); });
      },
      { rootMargin: '-130px 0px -65% 0px', threshold: 0 }
    );
    sections.forEach((s) => {
      const el = document.getElementById(`cat-${s.key}`);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [sections]);

  useEffect(() => {
    barRef.current?.querySelector(`[data-chip="${activeKey}"]`)?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [activeKey]);

  const goTo = (key) => {
    setActiveKey(key);
    document.getElementById(`cat-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const bg = isDark ? 'bg-[#1C1C1C]' : 'bg-[#FFF8F0]';
  const text = isDark ? 'text-white' : 'text-[#111111]';
  const accentBg = isDark ? 'bg-[#FFD700] text-black' : 'bg-[#D32F2F] text-white';
  const chip = isDark ? 'bg-[#2D2D2D] text-gray-100 border-white/10' : 'bg-white text-[#1A1A1A] border-[#D9CBB8]';

  return (
    <div className={`${bg} transition-colors duration-300 min-h-[70vh]`}>
      <h1 className="sr-only">{t('restaurant.name')} - {t('menu.title')}</h1>

      {/* sticky category bar */}
      <div className={`sticky top-[var(--header-h)] z-30 ${bg}/95 backdrop-blur-md border-b ${isDark ? 'border-white/10' : 'border-[#E8DDD0]'}`}>
        <div ref={barRef} className="max-w-7xl mx-auto flex gap-2 overflow-x-auto px-4 py-2.5 scrollbar-hide" role="tablist" aria-label={t('menu.categoriesTitle')}>
          {(sections.length ? sections.map((s) => s.key) : CATEGORY_ORDER).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={activeKey === key}
              data-chip={key}
              onClick={() => goTo(key)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-[15px] font-bold border whitespace-nowrap transition-colors ${
                activeKey === key ? `${accentBg} border-transparent font-bold shadow-md` : chip
              }`}
            >
              {label(key)}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 pt-6 pb-10">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-gray-100 dark:bg-gray-800 rounded-2xl h-72 animate-pulse" />
            ))}
          </div>
        ) : error ? (
          <p className="text-center text-red-500 py-16">{error}</p>
        ) : sections.length === 0 ? (
          <p className={`text-center py-16 ${text}`}>{t('menu.noResults')}</p>
        ) : (
          sections.map(({ key, items }, si) => (
            <section
              key={key}
              id={`cat-${key}`}
              data-cat={key}
              aria-labelledby={`cat-title-${key}`}
              className="scroll-mt-[calc(var(--header-h)+4.25rem)] mb-12 last:mb-0"
            >
              <motion.h2
                id={`cat-title-${key}`}
                initial={reduce ? false : { opacity: 0, x: isRtl ? 50 : -50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ duration: 0.55, ease: 'easeOut' }}
                className={`text-2xl sm:text-3xl font-black mb-5 flex items-center gap-3 ${text}`}
              >
                <span className={`w-1.5 h-7 rounded-full ${isDark ? 'bg-[#FFD700]' : 'bg-[#D32F2F]'}`} />
                {label(key)}
                <span className={`text-base font-bold ${isDark ? 'text-gray-400' : 'text-[#555555]'}`}>{items.length}</span>
              </motion.h2>

              {key === 'dessert' && <DessertArticleCard lang={lang} isDark={isDark} />}

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((dish, i) => (
                  <DishCard
                    key={dish._id}
                    dish={dish}
                    highlight={dish._id === highlightId}
                    onQuickView={setQuickViewDish}
                    priority={si === 0 && i === 0}
                    index={i}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      <QuickViewModal dish={quickViewDish} onClose={() => setQuickViewDish(null)} />

      {/* floating "go to checkout" pill, only when the cart has something in it */}
      {cart.length > 0 && (
        <Link
          to="/checkout"
          className={`fixed z-[37] left-1/2 -translate-x-1/2 bottom-[calc(var(--bottom-bar-h)+0.75rem)] flex items-center gap-3 pl-5 pr-5 py-3 rounded-full shadow-2xl font-bold text-sm whitespace-nowrap transition-transform hover:scale-105 ${accentBg}`}
        >
          <FiShoppingBag size={18} />
          <span>{t('cart.checkout')}</span>
          <span className="opacity-80">·</span>
          <span className="tabular-nums">{cartCount} {t('cart.items')}</span>
          <span className="tabular-nums">{totalPrice.toFixed(1)} QR</span>
        </Link>
      )}
    </div>
  );
}
