// src/components/layout/SupportButton.jsx
// Support / social button for the bottom bar: opens a small menu (support chat, WhatsApp, call,
// Telegram, Instagram). The chat window is rendered through a portal so it covers the whole page.
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FiPhone, FiMessageCircle, FiX, FiChevronRight, FiArrowRight } from 'react-icons/fi';
import { FaInstagram, FaTelegramPlane, FaFacebookF } from 'react-icons/fa';
import { MdSupportAgent } from 'react-icons/md';
import { siteSettings } from '../../config/siteSettings';
import { useTheme } from '../../context/ThemeContext';

export default function SupportButton() {
  const { t, i18n } = useTranslation();
  const { theme } = useTheme();
  const reduce = useReducedMotion();
  const isDark = theme === 'dark';
  const lang = i18n.language;
  const isRtl = lang === 'fa' || lang === 'ar';

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState(null);
  const [openQuestion, setOpenQuestion] = useState(null);
  const wrapRef = useRef(null);

  const accentBg = isDark ? 'bg-[#FFD700] text-black' : 'bg-[#D32F2F] text-white';
  const cardBg = isDark ? 'bg-[#1C1C1C] border-white/10' : 'bg-white border-gray-200';
  const textClass = isDark ? 'text-white' : 'text-[#1A1A1A]';
  const mutedClass = isDark ? 'text-gray-400' : 'text-gray-600';
  const hoverClass = isDark ? 'hover:bg-white/5' : 'hover:bg-gray-50';

  const actions = [
    { key: 'support', icon: MdSupportAgent, label: t('supportAgent.actions.support', 'پشتیبانی'), color: accentBg, onClick: () => { setIsChatOpen(true); setIsMenuOpen(false); } },
    { key: 'whatsapp', icon: FiMessageCircle, label: t('supportAgent.actions.whatsapp', 'واتساپ'), color: 'bg-[#25D366] text-white', href: `https://wa.me/${siteSettings.whatsappNumber}` },
    { key: 'call', icon: FiPhone, label: t('supportAgent.actions.call', 'تماس'), color: 'bg-[#007EE5] text-white', href: `tel:${siteSettings.phoneNumber.replace(/\s/g, '')}` },
    { key: 'telegram', icon: FaTelegramPlane, label: t('supportAgent.actions.telegram', 'تلگرام'), color: 'bg-[#229ED9] text-white', href: siteSettings.telegram },
    { key: 'facebook', icon: FaFacebookF, label: 'Facebook', color: 'bg-[#1877F2] text-white', href: siteSettings.facebook },
    { key: 'instagram', icon: FaInstagram, label: t('supportAgent.actions.instagram', 'اینستاگرام'), color: 'bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white', href: siteSettings.instagram },
  ];

  const categories = [
    { key: 'hours', icon: '🕐' },
    { key: 'menu', icon: '🍽️' },
    { key: 'order', icon: '🛵' },
    { key: 'reservation', icon: '🪑' },
    { key: 'payment', icon: '💳' },
  ];

  const questions = activeCategory
    ? Object.entries(t('supportAgent.questions', { returnObjects: true }))
        .filter(([key]) => key.startsWith(activeCategory))
        .map(([key, value]) => ({ id: key, ...value }))
    : [];

  // close the small menu when tapping outside or pressing Esc
  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setIsMenuOpen(false); };
    const onKey = (e) => { if (e.key === 'Escape') setIsMenuOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [isMenuOpen]);

  const chat = (
    <AnimatePresence>
      {isChatOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsChatOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-end md:items-center justify-center p-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={t('supportAgent.title', 'پشتیبانی')}
            dir={isRtl ? 'rtl' : 'ltr'}
            initial={{ scale: 0.9, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 50 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-[75vh] md:h-[600px] rounded-3xl flex flex-col shadow-2xl border ${cardBg} ${textClass}`}
          >
            <div className={`p-4 border-b ${isDark ? 'border-white/10' : 'border-gray-200'} flex items-center justify-between`}>
              <div className="flex items-center gap-3">
                {activeCategory && (
                  <button type="button" aria-label="Back" onClick={() => setActiveCategory(null)} className={`p-1 rounded-full ${mutedClass} ${hoverClass}`}>
                    {isRtl ? <FiArrowRight /> : <FiChevronRight style={{ transform: 'rotate(180deg)' }} />}
                  </button>
                )}
                <h3 className="font-bold text-lg flex items-center gap-2">
                  {t('supportAgent.title', 'پشتیبانی')}
                  <span className="flex items-center gap-1 text-xs font-medium text-green-500">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    {t('supportAgent.online', 'آنلاین')}
                  </span>
                </h3>
              </div>
              <button type="button" aria-label="Close" onClick={() => setIsChatOpen(false)} className={`p-2 rounded-full ${mutedClass} ${hoverClass}`}>
                <FiX />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <div className={`max-w-[80%] p-3 rounded-2xl ${isDark ? 'bg-white/10' : 'bg-gray-100'} ${isRtl ? 'rounded-tr-none' : 'rounded-tl-none'}`}>
                {t('supportAgent.subtitle')}
              </div>

              {!activeCategory && (
                <div className="grid grid-cols-1 gap-2 mt-4">
                  {categories.map((cat) => (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => setActiveCategory(cat.key)}
                      className={`w-full text-start p-3 rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} ${hoverClass} flex items-center justify-between transition-colors`}
                    >
                      <span className="flex items-center gap-3 font-medium">
                        <span className="text-xl">{cat.icon}</span>
                        {t(`supportAgent.categories.${cat.key}`)}
                      </span>
                      <FiChevronRight className={mutedClass} style={{ transform: isRtl ? 'scaleX(-1)' : 'none' }} />
                    </button>
                  ))}
                </div>
              )}

              {activeCategory && (
                <div className="space-y-2 mt-4">
                  {questions.map((q) => (
                    <div key={q.id} className={`rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} overflow-hidden`}>
                      <button
                        type="button"
                        onClick={() => setOpenQuestion(openQuestion === q.id ? null : q.id)}
                        className={`w-full text-start p-3 flex items-center justify-between font-medium text-sm ${hoverClass}`}
                      >
                        {q.q}
                        <FiChevronRight
                          className={`transition-transform ${mutedClass}`}
                          style={{ transform: openQuestion === q.id ? 'rotate(90deg)' : (isRtl ? 'scaleX(-1)' : 'none') }}
                        />
                      </button>
                      <AnimatePresence>
                        {openQuestion === q.id && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className={`overflow-hidden ${isDark ? 'bg-black/20' : 'bg-gray-50'}`}
                          >
                            <p className="p-3 text-sm">{q.a}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className={`p-4 border-t ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
              <p className={`text-center text-sm mb-3 ${mutedClass}`}>{t('supportAgent.stillNeedHelp')}</p>
              <a
                href={`https://wa.me/${siteSettings.whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-bold bg-[#25D366] hover:bg-[#1da851] transition-colors"
              >
                <FiMessageCircle /> {t('supportAgent.chatOnWhatsapp')}
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <div ref={wrapRef} className="relative">
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 12 }}
              transition={{ duration: 0.16 }}
              className={`absolute bottom-full mb-3 ${isRtl ? 'left-0 origin-bottom-left' : 'right-0 origin-bottom-right'} w-48 flex flex-col gap-1 p-2 rounded-2xl border shadow-2xl ${cardBg}`}
            >
              {actions.map((action) => {
                const inner = (
                  <>
                    <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${action.color}`}>
                      <action.icon size={18} />
                    </span>
                    <span className="font-medium text-sm truncate">{action.label}</span>
                  </>
                );
                const cls = `flex items-center gap-3 p-1.5 rounded-xl w-full text-start ${textClass} ${hoverClass}`;
                return action.href ? (
                  <a key={action.key} href={action.href} target="_blank" rel="noreferrer" className={cls}>{inner}</a>
                ) : (
                  <button key={action.key} type="button" onClick={action.onClick} className={cls}>{inner}</button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="button"
          whileTap={reduce ? undefined : { scale: 0.9 }}
          onClick={() => setIsMenuOpen((v) => !v)}
          aria-label={t('supportAgent.title', 'پشتیبانی')}
          aria-expanded={isMenuOpen}
          className={`relative w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-colors duration-300 ${isMenuOpen ? 'bg-gray-700 text-white' : accentBg}`}
        >
          {!isMenuOpen && (
            <span className={`absolute -top-0.5 ${isRtl ? '-left-0.5' : '-right-0.5'} flex h-3 w-3`}>
              <span className="absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75 animate-ping" />
              <span className={`relative inline-flex rounded-full h-3 w-3 bg-green-500 border-2 ${isDark ? 'border-[#1C1C1C]' : 'border-white'}`} />
            </span>
          )}
          {isMenuOpen ? <FiX size={22} /> : <MdSupportAgent size={26} />}
        </motion.button>
      </div>

      {typeof document !== 'undefined' && createPortal(chat, document.body)}
    </>
  );
}
