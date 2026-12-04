import { useLocation } from 'react-router-dom';
import { Menu, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { cn } from '@/lib/utils';
import { Button } from '../shared/petalia-ui';
import { ADMIN_NAV_ITEMS, isNavItemActive } from './admin-navigation';

// Blends the icon buttons into the translucent header (the `!` beats the unlayered .pt-btn styles).
const HEADER_ICON_BUTTON =
  '!border-0 !bg-[color-mix(in_srgb,var(--pt-dark)_88%,transparent)] !p-0 !shadow-none focus-visible:!outline-none hover:!translate-y-0 hover:!bg-[color-mix(in_srgb,var(--pt-dark)_88%,transparent)] hover:!shadow-none';

export function AdminHeader({ theme, onToggleTheme, onOpenSidebar, isSidebarOpen = false, menuButtonRef }) {
  const { pathname } = useLocation();
  const { admin } = useAdminStore();
  const currentPage = ADMIN_NAV_ITEMS.find((item) => isNavItemActive(pathname, item.href));
  const isDark = theme === 'dark';
  const themeLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <header className="sticky top-0 z-30 border-b border-[rgba(255,241,234,0.2)] bg-[color-mix(in_srgb,var(--pt-dark)_88%,transparent)] backdrop-blur-md">
      <div className="flex items-center gap-2 px-3 py-3 sm:gap-3 sm:px-4 md:gap-4 md:px-8">
        {/* Hamburger: only below the lg breakpoint, where the sidebar is an off-canvas drawer. */}
        <Button
          ref={menuButtonRef}
          variant="ghost"
          size="icon"
          className={cn(HEADER_ICON_BUTTON, 'lg:!hidden')}
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          aria-expanded={isSidebarOpen}
          aria-controls="admin-sidebar"
        >
          <Menu aria-hidden="true" />
        </Button>

        <h1 className="pt-display min-w-0 flex-1 truncate text-2xl sm:text-3xl">{currentPage?.label ?? 'Dashboard'}</h1>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <ShieldCheck aria-hidden="true" className="hidden size-6 text-(--pt-gold) sm:block" />
          <p className="hidden max-w-40 truncate font-bold sm:block">{admin?.name}</p>
          <Button
            variant="ghost"
            size="icon"
            className={HEADER_ICON_BUTTON}
            onClick={onToggleTheme}
            aria-label={themeLabel}
            title={themeLabel}
          >
            {isDark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
