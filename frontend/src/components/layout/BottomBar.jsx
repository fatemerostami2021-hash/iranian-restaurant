// src/components/layout/BottomBar.jsx
// Fixed bar at the bottom of every page (it never scrolls away):
//   language (3 flags) | dark / light | cart | support & social media
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdDarkMode, MdLightMode } from 'react-icons/md';
import { FiShoppingCart } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';
import { useCart } from '../../context/CartContext';
import CartDrawer from '../ui/CartDrawer';
import SupportButton from './SupportButton';
import FlagIcon from './FlagIcon';

// Qatar flag = Arabic, UK flag = English, Iran flag = Persian
const LANGUAGES = [
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
  { code: 'fa', label: 'فارسی' },
];

export default function BottomBar() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();
  const { totalItems } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const isDark = theme === 'dark';
  const current = (i18n.resolvedLanguage || i18n.language || 'ar').slice(0, 2);

  const barBg = isDark ? 'bg-[#1C1C1C]/95 border-[#F4B41A]/30' : 'bg-[#FFF8F0]/95 border-[#D32F2F]/20';
  const segBg = isDark ? 'bg-white/5' : 'bg-black/5';
  const activeLang = isDark ? 'bg-[#FFD700]/20 ring-1 ring-[#FFD700]/60' : 'bg-white ring-1 ring-[#D32F2F]/40 shadow-sm';
  const iconBtn = isDark ? 'text-[#FFD700] hover:bg-white/10' : 'text-[#D32F2F] hover:bg-black/5';
  const badge = isDark ? 'bg-[#FFD700] text-[#1A1A1A]' : 'bg-[#D32F2F] text-white';
  const themeLabel = isDark ? t('floatingBar.lightMode') : t('floatingBar.darkMode');

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-0 z-[38] ${barBg} backdrop-blur-md border-t shadow-[0_-6px_24px_rgba(0,0,0,0.18)]`}
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="max-w-3xl mx-auto h-16 px-3 sm:px-6 flex items-center justify-between gap-2">
          {/* language: the 3 flags are always visible; the selected one also shows its name */}
          <div role="group" aria-label={t('floatingBar.language')} className={`flex items-center gap-0.5 p-1 rounded-full ${segBg}`}>
            {LANGUAGES.map(({ code, label }) => {
              const selected = current === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => i18n.changeLanguage(code)}
                  aria-label={label}
                  aria-pressed={selected}
                  title={label}
                  className={`h-9 rounded-full flex items-center justify-center gap-1.5 transition-all ${
                    selected ? `ps-2 pe-3 ${activeLang}` : 'w-10 opacity-75 hover:opacity-100'
                  }`}
                >
                  <FlagIcon code={code} className="w-[26px] h-[18px]" />
                  {selected && <span className={`text-xs font-bold whitespace-nowrap ${isDark ? 'text-white' : 'text-[#1A1A1A]'}`}>{label}</span>}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${iconBtn}`}
            >
              {isDark ? <MdLightMode size={24} /> : <MdDarkMode size={24} />}
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={t('nav.cart')}
              title={t('nav.cart')}
              className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-colors ${iconBtn}`}
            >
              <FiShoppingCart size={22} />
              {totalItems > 0 && (
                <span className={`absolute top-0 end-0 min-w-[18px] h-[18px] px-1 rounded-full text-[11px] font-bold flex items-center justify-center shadow ${badge}`}>
                  {totalItems}
                </span>
              )}
            </button>

            <SupportButton />
          </div>
        </div>
      </div>

      {/* outside the bar on purpose, so the drawer can sit above the header */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
