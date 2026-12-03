import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Boxes, Flower2, LayoutDashboard, LogOut, MapPin, PanelLeftClose, PanelLeftOpen, ShoppingBag, Users, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '../shared/petalia-ui';
import { PetaliaMark } from './petalia-mark';

export const ADMIN_NAV_ITEMS = [
  { label: 'Overview', href: '/', icon: LayoutDashboard },
  { label: 'Products', href: '/products', icon: Flower2 },
  { label: 'Inventory', href: '/inventory', icon: Boxes },
  { label: 'Orders', href: '/orders', icon: ShoppingBag },
  { label: 'Clients', href: '/clients', icon: Users },
  { label: 'Delivery Areas', href: '/delivery-areas', icon: MapPin },
];

export function isNavItemActive(pathname, href) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Below the `lg` breakpoint (1024px) the sidebar is an off-canvas drawer controlled by `isOpen`.
 * From `lg` up it is docked on the side and `isOpen` is ignored; `collapsed` shrinks it to an icon rail.
 */
export function AdminSidebar({ collapsed, onToggleCollapsed, onRequestLogout, isOpen = false, onClose }) {
  const { pathname } = useLocation();
  const closeButtonRef = useRef(null);

  // Move focus into the drawer when it opens so keyboard users land inside it.
  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus();
  }, [isOpen]);

  return (
    <aside
      id="admin-sidebar"
      aria-label="Dashboard navigation"
      className={cn(
        // Drawer (default): fixed, full height, slides in from the left.
        'pt-sidebar fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] shrink-0 flex-col gap-6 overflow-y-auto overscroll-contain p-4',
        'transition-[transform,visibility,width] duration-300',
        isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full',
        // Desktop (lg+): docked in the page flow, always visible.
        'lg:visible lg:sticky lg:top-0 lg:z-20 lg:h-screen lg:translate-x-0',
        collapsed ? 'lg:w-24' : 'lg:w-72',
      )}
    >
      <div className={cn('flex items-center justify-between gap-2', collapsed && 'lg:flex-col lg:justify-center')}>
        <div className="flex items-center gap-3">
          <PetaliaMark />
          <span className={cn('pt-display text-2xl tracking-[0.12em]', collapsed && 'lg:sr-only')}>PETALIA</span>
        </div>

        {/* `!` modifiers are needed because .pt-btn sets its own display in unlayered CSS. */}
        <Button
          ref={closeButtonRef}
          variant="ghost"
          size="icon"
          className="lg:!hidden"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X aria-hidden="true" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="!hidden lg:!inline-flex"
          onClick={onToggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          aria-controls="admin-sidebar"
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
        </Button>
      </div>

      <nav aria-label="Main">
        <ul className="grid gap-1.5">
          {ADMIN_NAV_ITEMS.map(({ label, href, icon: Icon }) => {
            const isActive = isNavItemActive(pathname, href);
            return (
              <li key={href} className={cn(href === '/' && 'hidden lg:list-item')}>
                <Link
                  to={href}
                  onClick={onClose}
                  aria-current={isActive ? 'page' : undefined}
                  title={label}
                  className={cn('pt-nav-link', collapsed && 'lg:justify-center lg:px-0')}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className={cn(collapsed && 'lg:sr-only')}>{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="mt-auto">
        <Button
          variant="ghost"
          className={cn('w-full !justify-start', collapsed && 'lg:!justify-center lg:!px-0')}
          onClick={onRequestLogout}
          title="Logout"
        >
          <LogOut aria-hidden="true" className="size-5 shrink-0" />
          <span className={cn(collapsed && 'lg:sr-only')}>Logout</span>
        </Button>
      </div>
    </aside>
  );
}
