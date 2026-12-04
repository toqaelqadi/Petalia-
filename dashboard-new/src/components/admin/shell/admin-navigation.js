import { Boxes, Flower2, LayoutDashboard, MapPin, ShoppingBag, Users } from 'lucide-react';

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
