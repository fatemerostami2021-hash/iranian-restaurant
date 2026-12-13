// src/components/layout/MobileNav.jsx
// The one menu that the hamburger button opens (all screen sizes).
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdMenuBook,
  MdRestaurant,
  MdEventSeat,
  MdPhotoLibrary,
  MdArticle,
  MdInfo,
  MdPhoneInTalk,
  MdWorkOutline,
  MdClose,
  MdAdminPanelSettings,
  MdAccountCircle,
  MdLogin,
  MdBreakfastDining,
  MdLunchDining,
  MdDinnerDining,
  MdLocalDrink,
  MdFastfood,
  MdIcecream,
} from 'react-icons/md';
import { useEffect } from 'react';

const navItems = [
  { key: 'menu', label: 'nav.menu', icon: MdMenuBook, href: '/' },
  { key: 'restaurant', label: 'nav.restaurant', icon: MdRestaurant, href: '/restaurant' },
  { key: 'reservation', label: 'nav.reservation', icon: MdEventSeat, href: '/reservation' },
  { key: 'gallery', label: 'nav.gallery', icon: MdPhotoLibrary, href: '/gallery' },
  { key: 'articles', label: 'nav.articles', icon: MdArticle, href: '/articles' },
  { key: 'about', label: 'nav.about', icon: MdInfo, href: '/about' },
  { key: 'contact', label: 'nav.contact', icon: MdPhoneInTalk, href: '/contact' },
  { key: 'careers', label: 'nav.careers', icon: MdWorkOutline, href: '/careers' },
];

const menuCategories = [
  { key: 'main', icon: MdLunchDining },
  { key: 'combo', icon: MdDinnerDining },
  { key: 'breakfast', icon: MdBreakfastDining },
  { key: 'appetizer', icon: MdFastfood },
  { key: 'drinks', icon: MdLocalDrink },
  { key: 'dessert', icon: MdIcecream },
];

export default function MobileNav({ open, onClose, onOpenAuth }) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isRtl = i18n.language === 'fa' || i18n.language === 'ar';
  const isAdmin = localStorage.getItem('adminToken') !== null;
  const isCustomer = localStorage.getItem('customerToken') !== null;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const isActive = (href) => (href === '/' ? location.pathname === '/' : location.pathname.startsWith(href));
  const catLabel = (k) => (k === 'dessert' ? t('dessert') : t(`menu.categories.${k}`));
  const rowBase = 'flex items-center gap-3 px-4 py-3 rounded-xl transition-all group';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.nav
            key="drawer"
            aria-label={t('bottomBar.openMenu')}
            dir={isRtl ? 'rtl' : 'ltr'}
            initial={{ x: isRtl ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: isRtl ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 bottom-0 w-[85%] max-w-sm bg-white dark:bg-[#1C1C1C] z-50 shadow-2xl"
            style={isRtl ? { left: 0 } : { right: 0 }}
          >
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-800" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top))' }}>
                <Link to="/" onClick={onClose} className="text-lg font-bold text-[#D32F2F] dark:text-[#FFD700]">
                  {t('restaurant.name')}
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label={t('searchPro.close')}
                  className="p-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors"
                >
                  <MdClose size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-1">
                {navItems.map(({ key, label, icon: Icon, href }) => {
                  const active = isActive(href);
                  return (
                    <Link
                      key={key}
                      to={href}
                      onClick={onClose}
                      aria-current={active ? 'page' : undefined}
                      className={`${rowBase} ${active
                        ? 'bg-[#D32F2F]/10 dark:bg-[#FFD700]/10 text-[#D32F2F] dark:text-[#FFD700]'
                        : 'text-gray-700 dark:text-gray-200 hover:bg-[#FFD700]/10'}`}
                    >
                      <Icon size={22} className={active ? '' : 'text-gray-500 dark:text-gray-400 group-hover:text-[#D32F2F] dark:group-hover:text-[#FFD700] transition'} />
                      <span className="font-medium">{t(label)}</span>
                    </Link>
                  );
                })}

                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <p className="text-xs font-medium text-gray-400 dark:text-gray-500 px-4 mb-2">{t('menu.categoriesTitle')}</p>
                  <div className="grid grid-cols-2 gap-1">
                    {menuCategories.map(({ key, icon: Icon }) => (
                      <Link
                        key={key}
                        to={`/?category=${key}`}
                        onClick={onClose}
                        className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-[#FFD700]/10 rounded-xl transition-all group"
                      >
                        <Icon size={18} className="shrink-0 text-gray-400 group-hover:text-[#D32F2F] dark:group-hover:text-[#FFD700] transition" />
                        <span className="truncate">{catLabel(key)}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 space-y-1">
                  {isCustomer ? (
                    <Link to="/profile" onClick={onClose} className={`${rowBase} text-gray-700 dark:text-gray-200 hover:bg-[#FFD700]/10`}>
                      <MdAccountCircle size={22} className="text-gray-500 dark:text-gray-400 group-hover:text-[#D32F2F] dark:group-hover:text-[#FFD700] transition" />
                      <span className="font-medium">{t('bottomBar.account')}</span>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className={`${rowBase} w-full bg-[#FFD700] hover:bg-[#FFC700] text-black font-bold justify-center`}
                    >
                      <MdLogin size={20} />
                      <span>{t('authModal.login')} / {t('authModal.register')}</span>
                    </button>
                  )}

                  <Link to={isAdmin ? '/admin/dashboard' : '/admin/login'} onClick={onClose} className={`${rowBase} text-gray-700 dark:text-gray-200 hover:bg-[#FFD700]/10`}>
                    <MdAdminPanelSettings size={22} className="text-gray-500 dark:text-gray-400 group-hover:text-[#D32F2F] dark:group-hover:text-[#FFD700] transition" />
                    <span className="font-medium">{isAdmin ? t('admin.dashboard') : t('admin.login')}</span>
                  </Link>
                </div>
              </div>
            </div>
          </motion.nav>
        </>
      )}
    </AnimatePresence>
  );
}
