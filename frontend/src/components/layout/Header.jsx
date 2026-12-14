// src/components/layout/Header.jsx
// Slim top bar: logo + search + one menu (hamburger) button. Everything else
// (language, theme, cart, support) lives in the bottom bar, the other links in the drawer.
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { MdSearch, MdRestaurantMenu } from 'react-icons/md';

import MobileNav from './MobileNav';
import AuthModal from '../ui/AuthModal';
import SearchMegaMenu from '../search/SearchMegaMenu';
import WaveText from './WaveText';
import { useTheme } from '../../context/ThemeContext';

export default function Header() {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  const closeSearch = useCallback(() => setSearchOpen(false), []);

  // close the drawer / search whenever the page changes
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [location.pathname]);

  // clicking the logo (or "Menu") always lands on the menu page; if we are already there, scroll to top
  const onLogoClick = () => {
    if (location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (location.search) navigate('/', { replace: true });
    }
  };

  const logoSrc = '/images/logo/logo-header.webp';
  const barClasses = isDark ? 'bg-[#1C1C1C]/95 border-[#F4B41A]/30' : 'bg-[#FFF8F0]/95 border-[#D32F2F]/20';
  const brandColor = isDark ? 'text-[#F4B41A]' : 'text-[#D32F2F]';
  const iconBtn = isDark
    ? 'text-white hover:text-[#FFD700] hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-[#FFD700]/60 aria-expanded:bg-[#FFD700]/20'
    : 'text-[#1A1A1A] hover:text-[#B8860B] hover:bg-[#FFD700]/25 focus-visible:ring-2 focus-visible:ring-[#FFD700] aria-expanded:bg-[#FFD700]/35';
  const menuBtn = 'kd-blink-btn bg-[#FFD700] text-black focus-visible:ring-4 focus-visible:ring-[#FFD700]/50';
  const searchPill = isDark
    ? 'bg-white/5 border-white/10 text-gray-300 hover:border-[#F4B41A]/50'
    : 'bg-white border-[#E8DDD0] text-gray-600 hover:border-[#D32F2F]/40';

  return (
    <>
      <header
        className={`sticky top-0 z-40 ${barClasses} backdrop-blur-md border-b shadow-lg transition-colors duration-300`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-2">
          <Link to="/" onClick={onLogoClick} className="flex items-center gap-2 min-w-0 shrink group" aria-label={t('restaurant.name')}>
            <img
              src={logoSrc}
              alt=""
              className="kd-blink-logo h-9 md:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 shrink-0"
              loading="eager"
              width="200"
              height="129"
            />
            <span className="min-w-0 leading-tight">
              <span className={`block text-[13.5px] sm:text-lg md:text-xl font-black leading-[1.15] ${brandColor} line-clamp-2 sm:line-clamp-1`}>
                <WaveText text={t('restaurant.name')} />
              </span>
              <span className={`hidden sm:block text-xs font-bold truncate ${isDark ? 'text-gray-200' : 'text-[#3A3A3A]'}`}>{t('brand.tagline')}</span>
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* search: a wide pill on tablets/desktop, an icon on phones */}
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t('searchPro.button')}
              aria-expanded={searchOpen}
              className={`hidden md:flex items-center gap-2 h-10 w-56 lg:w-72 px-4 rounded-full border text-sm transition-colors ${searchPill}`}
            >
              <MdSearch size={20} className="shrink-0" />
              <span className="truncate">{t('searchPro.button')}…</span>
            </button>
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label={t('searchPro.button')}
              aria-expanded={searchOpen}
              className={`md:hidden p-2 rounded-xl transition-colors ${iconBtn}`}
            >
              <MdSearch size={24} />
            </button>

            <Link
              to="/"
              onClick={onLogoClick}
              className={`flex items-center gap-1 h-9 px-2.5 sm:h-10 sm:px-3.5 rounded-full text-[13px] sm:text-sm font-black transition-transform hover:scale-105 ${menuBtn}`}
            >
              <MdRestaurantMenu size={19} />
              <span>{t('nav.menu')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('bottomBar.openMenu')}
              aria-expanded={menuOpen}
              className={`p-2 rounded-xl transition-colors ${iconBtn}`}
            >
              <span className="flex flex-col items-end gap-[5px] w-6" aria-hidden="true">
                <span className="block h-[3px] w-6 rounded-full bg-current" />
                <span className="block h-[3px] w-3.5 rounded-full bg-current" />
                <span className="block h-[3px] w-[18px] rounded-full bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* slogan: phones get a slim line under the logo bar */}
      <p className={`sm:hidden text-center text-[13px] font-extrabold py-1.5 px-3 border-b ${isDark ? 'bg-[#2A2A2A] text-[#FFD700] border-white/10' : 'bg-[#FDECEA] text-[#B71C1C] border-[#D32F2F]/15'}`}>
        ★ {t('brand.tagline')} ★
      </p>

      <SearchMegaMenu open={searchOpen} onClose={closeSearch} />
      <MobileNav open={menuOpen} onClose={() => setMenuOpen(false)} onOpenAuth={() => { setMenuOpen(false); setIsAuthOpen(true); }} />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(token) => {
          localStorage.setItem('customerToken', token);
          setIsAuthOpen(false);
          navigate('/profile');
        }}
      />
    </>
  );
}
