// src/pages/Gallery.jsx
// "Restaurant Gallery": real photos of the restaurant (WebP), category filter, full-screen viewer,
// a VIP reservation banner and the delivery-app strip (Snoonu / Talabat / Keeta) underneath.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FiX, FiChevronLeft, FiChevronRight, FiStar } from 'react-icons/fi';
import { useTheme } from '../context/ThemeContext';
import DeliveryApps from '../components/home/DeliveryApps';

const BASE = '/images/gallery/restaurant';
const PHOTOS = [
  { id: 'dining-2', cat: 'hall' },
  { id: 'vip-1', cat: 'vip' },
  { id: 'open-kitchen', cat: 'kitchen' },
  { id: 'dessert-1', cat: 'dessert' },
  { id: 'vip-hall', cat: 'vip' },
  { id: 'dining-1', cat: 'hall' },
  { id: 'vip-2', cat: 'vip' },
  { id: 'kitchen-counter', cat: 'kitchen' },
  { id: 'dessert-2', cat: 'dessert' },
  { id: 'corridor', cat: 'vip' },
];
const FILTERS = ['all', 'vip', 'hall', 'kitchen', 'dessert'];

export default function Gallery() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const reduce = useReducedMotion();
  const isDark = theme === 'dark';
  const isRtl = i18n.language === 'fa' || i18n.language === 'ar';

  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null); // index inside the filtered list

  const list = useMemo(() => PHOTOS.filter((p) => filter === 'all' || p.cat === filter), [filter]);
  const caption = (id) => t(`galleryPage.items.${id}`);

  const close = useCallback(() => setOpen(null), []);
  const step = useCallback((d) => setOpen((i) => (i === null ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    if (open === null) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(isRtl ? -1 : 1);
      else if (e.key === 'ArrowLeft') step(isRtl ? 1 : -1);
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, close, step, isRtl]);

  const bg = isDark ? 'bg-[#1C1C1C]' : 'bg-[#FFF8F0]';
  const text = isDark ? 'text-[#F7F0E6]' : 'text-[#111111]';
  const muted = isDark ? 'text-gray-300' : 'text-[#3A3A3A]';
  const accentBg = isDark ? 'bg-[#FFD700] text-black' : 'bg-[#D32F2F] text-white';
  const chip = isDark ? 'bg-[#2D2D2D] text-gray-100 border-white/10' : 'bg-white text-[#1A1A1A] border-[#D9CBB8]';

  const current = open !== null ? list[open] : null;

  return (
    <div className={`${bg} ${text} transition-colors duration-300`}>
      <div className="max-w-6xl mx-auto px-4 py-8 md:py-12">
        <motion.header
          initial={reduce ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-7"
        >
          <h1 className="text-3xl md:text-5xl font-black leading-tight">{t('galleryPage.title')}</h1>
          <p className={`mt-3 text-base md:text-lg font-semibold max-w-2xl mx-auto ${muted}`}>{t('galleryPage.subtitle')}</p>
        </motion.header>

        <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide md:justify-center" role="tablist">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`shrink-0 px-5 py-2.5 rounded-full text-sm font-bold border whitespace-nowrap transition-colors ${filter === f ? `${accentBg} border-transparent shadow-md` : chip}`}
            >
              {t(`galleryPage.filters.${f}`)}
            </button>
          ))}
        </div>

        <motion.ul layout className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          <AnimatePresence mode="popLayout">
            {list.map((p, i) => (
              <motion.li
                layout
                key={p.id}
                initial={reduce ? false : { opacity: 0, y: 30, scale: 0.97 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: '-30px' }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, delay: (i % 3) * 0.07 }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(i)}
                  className="group relative block w-full aspect-[3/4] rounded-2xl overflow-hidden shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-[#D32F2F]/50"
                  aria-label={caption(p.id)}
                >
                  <img
                    src={`${BASE}/${p.id}-360.webp`}
                    srcSet={`${BASE}/${p.id}-360.webp 360w, ${BASE}/${p.id}-720.webp 720w`}
                    sizes="(min-width: 768px) 33vw, 50vw"
                    alt={caption(p.id)}
                    width="360"
                    height="640"
                    loading={i < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute inset-x-0 bottom-0 p-3 pt-10 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white text-[13px] md:text-sm font-bold leading-snug text-start">
                    {caption(p.id)}
                  </span>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {/* VIP reservation banner */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.6 }}
          aria-labelledby="gallery-cta"
          className={`mt-12 rounded-3xl overflow-hidden border grid md:grid-cols-[1fr_1.1fr] ${isDark ? 'bg-[#2D2D2D] border-[#3E2723]' : 'bg-white border-[#E8DDD0]'}`}
        >
          <div className="grid grid-cols-2 gap-0.5 min-h-[220px]">
            {['vip-1', 'vip-2'].map((id) => (
              <img key={id} src={`${BASE}/${id}-360.webp`} alt={caption(id)} width="360" height="640" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            ))}
          </div>
          <div className="p-6 md:p-8 flex flex-col justify-center gap-3">
            <span className={`inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wide ${isDark ? 'text-[#FFD700]' : 'text-[#D32F2F]'}`}><FiStar /> VIP</span>
            <h2 id="gallery-cta" className="text-2xl md:text-3xl font-black leading-tight">{t('galleryPage.ctaTitle')}</h2>
            <p className={`text-base font-semibold ${muted}`}>{t('galleryPage.ctaText')}</p>
            <Link to="/reservation" className={`self-start mt-1 px-6 py-3 rounded-full font-bold text-base transition-transform hover:scale-105 ${accentBg}`}>
              {t('galleryPage.ctaButton')}
            </Link>
          </div>
        </motion.section>
      </div>

      {/* Snoonu / Talabat / Keeta + call to reserve */}
      <DeliveryApps />

      {/* full-screen viewer */}
      <AnimatePresence>
        {current && (
          <motion.div
            key="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={caption(current.id)}
            dir={isRtl ? 'rtl' : 'ltr'}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/95 flex flex-col"
            onClick={close}
          >
            <div className="flex items-center justify-between p-3 text-white" onClick={(e) => e.stopPropagation()}>
              <span className="text-sm font-bold tabular-nums opacity-80">{open + 1} / {list.length}</span>
              <button type="button" onClick={close} aria-label={t('galleryPage.lightbox.close')} className="p-2.5 rounded-full bg-white/10 hover:bg-white/20" autoFocus>
                <FiX size={22} />
              </button>
            </div>
            <div className="flex-1 min-h-0 relative flex items-center justify-center px-2" onClick={(e) => e.stopPropagation()}>
              <button type="button" onClick={() => step(isRtl ? 1 : -1)} aria-label={t('galleryPage.lightbox.prev')} className="absolute start-2 z-10 p-3 rounded-full bg-white/15 hover:bg-white/30 text-white">
                {isRtl ? <FiChevronRight size={24} /> : <FiChevronLeft size={24} />}
              </button>
              <motion.img
                key={current.id}
                initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25 }}
                src={`${BASE}/${current.id}-720.webp`}
                alt={caption(current.id)}
                className="max-h-full max-w-full object-contain rounded-xl"
              />
              <button type="button" onClick={() => step(isRtl ? -1 : 1)} aria-label={t('galleryPage.lightbox.next')} className="absolute end-2 z-10 p-3 rounded-full bg-white/15 hover:bg-white/30 text-white">
                {isRtl ? <FiChevronLeft size={24} /> : <FiChevronRight size={24} />}
              </button>
            </div>
            <p className="p-4 text-center text-white text-base font-bold" onClick={(e) => e.stopPropagation()}>{caption(current.id)}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
