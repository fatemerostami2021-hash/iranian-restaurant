// Cookie consent card — same look as AuthPromptModal (dark #1C1C1C, gold border).
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FiX } from 'react-icons/fi';
import { getConsent, saveConsent, applyConsent, OPEN_EVENT } from '../../lib/consent';

export default function CookieConsent({ openOnMount = false }) {
  const { t, i18n } = useTranslation();
  const [show, setShow] = useState(false);
  const [manage, setManage] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  const lang = (i18n.language || 'en').slice(0, 2);
  const dir = lang === 'fa' || lang === 'ar' ? 'rtl' : 'ltr';
  const tx = (key, fallback) => t('cookie.' + key, { defaultValue: fallback });

  useEffect(() => {
    const load = () => {
      const saved = getConsent();
      if (saved) {
        setAnalytics(!!saved.analytics);
        setMarketing(!!saved.marketing);
      }
      return saved;
    };

    const saved = load();
    if (saved) applyConsent(saved);
    else setShow(true);
    if (openOnMount) {
      setManage(true);
      setShow(true);
    }

    const onOpen = () => {
      load();
      setManage(true);
      setShow(true);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const decide = (a, m) => {
    saveConsent({ analytics: a, marketing: m });
    setAnalytics(a);
    setMarketing(m);
    setShow(false);
    setManage(false);
  };

  const close = () => {
    if (getConsent()) setShow(false);
    else setManage(false);
  };

  const ghostBtn =
    'flex-1 min-h-[44px] border border-white/15 text-gray-200 font-semibold py-2.5 rounded-xl hover:bg-white/5 transition text-sm';
  const goldBtn =
    'w-full min-h-[44px] bg-[#FFD700] text-black font-bold py-3 rounded-xl hover:bg-[#FFC700] transition';

  const Row = ({ id, label, desc, checked, onChange, locked }) => (
    <label
      htmlFor={id}
      className="flex items-start gap-3 py-3 border-b border-white/10 last:border-0 cursor-pointer"
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={locked}
        onChange={onChange}
        className="mt-1 h-5 w-5 shrink-0 accent-[#FFD700]"
      />
      <span className="block">
        <span className="block text-sm font-bold text-white">{label}</span>
        <span className="block text-xs text-gray-400 leading-relaxed mt-0.5">{desc}</span>
      </span>
    </label>
  );

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="kd-cookie"
          role="dialog"
          aria-modal="false"
          aria-labelledby="kd-cookie-title"
          dir={dir}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 40 }}
          transition={{ duration: 0.3 }}
          className="fixed z-[90] bottom-[calc(var(--bottom-bar-h)+0.75rem)] left-3 right-3 sm:left-auto sm:right-4 sm:bottom-[calc(var(--bottom-bar-h)+1rem)] sm:w-[24rem] max-h-[85vh] overflow-y-auto bg-[#1C1C1C] border border-[#FFD700]/20 rounded-3xl p-5 sm:p-6 shadow-2xl"
          style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
        >
          <button
            type="button"
            onClick={close}
            aria-label={tx('close', 'Close')}
            className="absolute top-4 left-4 text-gray-400 hover:text-white"
          >
            <FiX size={20} />
          </button>

          {!manage ? (
            <>
              <h3 id="kd-cookie-title" className="text-lg font-black text-[#FFD700] mb-2 px-7">
                {tx('title', 'We value your privacy')}
              </h3>
              <p className="text-gray-300 text-sm leading-relaxed mb-1">
                {tx(
                  'text',
                  'We use essential cookies to make the site work and, only with your permission, analytics cookies to improve it. You can change your choice at any time.'
                )}
              </p>
              <Link
                to="/privacy"
                className="inline-block text-[#FFD700] text-sm underline mb-4 hover:text-[#FFC700]"
              >
                {tx('privacyLink', 'Privacy policy')}
              </Link>

              <button type="button" onClick={() => decide(true, true)} className={goldBtn + ' mb-3'}>
                {tx('accept', 'Accept all')}
              </button>
              <div className="flex gap-3">
                <button type="button" onClick={() => decide(false, false)} className={ghostBtn}>
                  {tx('reject', 'Reject all')}
                </button>
                <button type="button" onClick={() => setManage(true)} className={ghostBtn}>
                  {tx('manage', 'Manage')}
                </button>
              </div>
            </>
          ) : (
            <>
              <h3 id="kd-cookie-title" className="text-lg font-black text-[#FFD700] mb-2 px-7">
                {tx('settingsTitle', 'Cookie settings')}
              </h3>
              <div className="mb-4">
                <Row
                  id="kd-ck-necessary"
                  label={tx('necessary', 'Strictly necessary')}
                  desc={tx('necessaryDesc', 'Needed for the site to work. Always on.')}
                  checked
                  locked
                  onChange={() => {}}
                />
                <Row
                  id="kd-ck-analytics"
                  label={tx('analytics', 'Analytics')}
                  desc={tx('analyticsDesc', 'Helps us understand which pages are used (Google Analytics).')}
                  checked={analytics}
                  onChange={(e) => setAnalytics(e.target.checked)}
                />
                <Row
                  id="kd-ck-marketing"
                  label={tx('marketing', 'Marketing')}
                  desc={tx('marketingDesc', 'Not used at the moment. Your choice is stored for future use.')}
                  checked={marketing}
                  onChange={(e) => setMarketing(e.target.checked)}
                />
              </div>

              <button type="button" onClick={() => decide(analytics, marketing)} className={goldBtn + ' mb-3'}>
                {tx('save', 'Save choices')}
              </button>
              <div className="flex gap-3">
                <button type="button" onClick={() => decide(true, true)} className={ghostBtn}>
                  {tx('accept', 'Accept all')}
                </button>
                <button type="button" onClick={() => decide(false, false)} className={ghostBtn}>
                  {tx('reject', 'Reject all')}
                </button>
              </div>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
