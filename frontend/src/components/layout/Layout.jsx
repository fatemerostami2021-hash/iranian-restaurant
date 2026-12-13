import Header from './Header';
import Footer from './Footer';
import BottomBar from './BottomBar';
import InstallPromptManager from '../pwa/InstallPromptManager';
import AppOpenSplash from '../pwa/AppOpenSplash';

export default function Layout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-surface-dark transition-colors">
      <AppOpenSplash />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      {/* keeps the last part of the page from hiding behind the fixed bottom bar */}
      <div aria-hidden="true" style={{ height: 'var(--bottom-bar-h)' }} />
      {/* language, theme, cart, support and social media: always visible */}
      <BottomBar />
      <InstallPromptManager />
    </div>
  );
}
