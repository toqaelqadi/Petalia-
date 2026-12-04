import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { cn } from '@/lib/utils';
import { ConfirmDialog } from '../shared/modal';
import { AdminHeader } from './admin-header';
import { AdminSidebar } from './admin-sidebar';

const DESKTOP_QUERY = '(min-width: 1024px)'; // Tailwind `lg`

export function AdminShell({ children }) {
  const { pathname } = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileNavState, setMobileNavState] = useState({ pathname, isOpen: false });
  const isMobileNavOpen = mobileNavState.pathname === pathname && mobileNavState.isOpen;
  const [theme, setTheme] = useState(() => window.localStorage.getItem('pt_admin_theme') || 'light');
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);
  const { notice, dismissNotice, logout } = useAdminStore();
  const menuButtonRef = useRef(null);
  const wasMobileNavOpen = useRef(false);

  const setIsMobileNavOpen = useCallback((isOpen) => setMobileNavState({ pathname, isOpen }), [pathname]);
  const openMobileNav = useCallback(() => setIsMobileNavOpen(true), [setIsMobileNavOpen]);
  const closeMobileNav = useCallback(() => setIsMobileNavOpen(false), [setIsMobileNavOpen]);
  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  const requestLogout = () => {
    setIsMobileNavOpen(false);
    setIsConfirmingLogout(true);
  };

  const handleLogout = async () => {
    setIsConfirmingLogout(false);
    // Clearing the session makes the protected layout redirect to /login.
    await logout();
  };

  // While the drawer is open: Escape closes it and the page behind it does not scroll.
  useEffect(() => {
    if (!isMobileNavOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setIsMobileNavOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileNavOpen, setIsMobileNavOpen]);

  // Give focus back to the hamburger after the drawer closes.
  useEffect(() => {
    if (wasMobileNavOpen.current && !isMobileNavOpen) menuButtonRef.current?.focus();
    wasMobileNavOpen.current = isMobileNavOpen;
  }, [isMobileNavOpen]);

  // Rotating a tablet or widening the window to desktop size drops the drawer state.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const handleChange = (event) => {
      if (event.matches) setMobileNavState((current) => ({ ...current, isOpen: false }));
    };
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.adminTheme = theme;
    window.localStorage.setItem('pt_admin_theme', theme);
    return () => {
      delete document.documentElement.dataset.adminTheme;
    };
  }, [theme]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(dismissNotice, notice.tone === 'error' ? 5000 : 2600);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);

  useEffect(() => {
    // Browsers report this layout notification as an error even though nothing failed.
    function ignoreResizeObserverNotice(event) {
      if (event.message?.includes('ResizeObserver loop')) {
        event.stopImmediatePropagation();
      }
    }
    window.addEventListener('error', ignoreResizeObserverNotice, true);
    return () => window.removeEventListener('error', ignoreResizeObserverNotice, true);
  }, []);

  return (
    <div className="flex min-h-dvh w-full min-w-0">
      {/* Backdrop for the mobile/tablet drawer; clicking it closes the drawer. */}
      <div
        aria-hidden="true"
        onClick={closeMobileNav}
        className={cn(
          'fixed inset-0 z-40 bg-[rgba(20,5,12,0.7)] backdrop-blur-sm transition-opacity duration-300 lg:hidden',
          isMobileNavOpen ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      />

      <AdminSidebar
        collapsed={isCollapsed}
        onToggleCollapsed={() => setIsCollapsed((value) => !value)}
        onRequestLogout={requestLogout}
        isOpen={isMobileNavOpen}
        onClose={closeMobileNav}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenSidebar={openMobileNav}
          isSidebarOpen={isMobileNavOpen}
          menuButtonRef={menuButtonRef}
        />
        <main id="main" className="min-w-0 flex-1 px-4 py-5 sm:px-5 sm:py-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>

      <div role="status" aria-live="polite">
        {notice && (
          <p key={notice.id} className={cn('pt-toast', notice.tone === 'error' && 'pt-toast--error')}>
            {notice.message}
          </p>
        )}
      </div>

      <ConfirmDialog
        open={isConfirmingLogout}
        title="Log out of the dashboard?"
        message="You will need to sign in again to manage orders, products and clients."
        confirmLabel="Log out"
        tone="danger"
        onConfirm={handleLogout}
        onCancel={() => setIsConfirmingLogout(false)}
      />
    </div>
  );
}
