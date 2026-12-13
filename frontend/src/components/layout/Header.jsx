// src/components/layout/Header.jsx
// Slim top bar: logo + search + one menu (hamburger) button. Everything else
// (language, theme, cart, support) lives in the bottom bar, the other links in the drawer.
import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { GiHamburgerMenu } from 'react-icons/gi';
import { MdSearch } from 'react-icons/md';

import MobileNav from './MobileNav';
import AuthModal from '../ui/AuthModal';
import SearchMegaMenu from '../search/SearchMegaMenu';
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
    ? 'text-white hover:text-[#F4B41A] hover:bg-white/10'
    : 'text-[#1A1A1A] hover:text-[#D32F2F] hover:bg-black/5';
  const searchPill = isDark
    ? 'bg-white/5 border-white/10 text-gray-300 hover:border-[#F4B41A]/50'
    : 'bg-white border-[#E8DDD0] text-gray-600 hover:border-[#D32F2F]/40';

  return (
    <>
      <header
        className={`sticky top-0 z-40 ${barClasses} backdrop-blur-md border-b shadow-lg transition-colors duration-300`}
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-3">
          <Link to="/" onClick={onLogoClick} className="flex items-center gap-2 min-w-0 shrink group" aria-label={t('restaurant.name')}>
            <img
              src={logoSrc}
              alt=""
              className="h-9 md:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-105 shrink-0"
              loading="eager"
              width="200"
              height="129"
            />
            <span className={`text-sm md:text-lg font-bold ${brandColor} truncate hidden sm:inline`}>
              {t('restaurant.name')}
            </span>
          </Link>

          <div className="flex items-center gap-1.5 shrink-0">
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
              className={`md:hidden p-2.5 rounded-xl transition-colors ${iconBtn}`}
            >
              <MdSearch size={24} />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label={t('bottomBar.openMenu')}
              aria-expanded={menuOpen}
              className={`p-2.5 rounded-xl transition-colors ${iconBtn}`}
            >
              <GiHamburgerMenu size={24} />
            </button>
          </div>
        </div>
      </header>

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
