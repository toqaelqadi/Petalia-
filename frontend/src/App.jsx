import { Navigate, Route, Routes } from 'react-router-dom';
import { AdminStoreProvider } from '@/lib/petalia/admin-store';
import { OverviewDashboard } from '@/components/admin/overview/overview-dashboard';
import { ProductsManager } from '@/components/admin/products/products-manager';
import { InventoryManager } from '@/components/admin/inventory/inventory-manager';
import { OrdersManager } from '@/components/admin/orders/orders-manager';
import { ClientsManager } from '@/components/admin/clients/clients-manager';
import { DeliveryAreasManager } from '@/components/admin/delivery-areas/delivery-areas-manager';
import DashboardLayout from '@/pages/dashboard-layout';
import { ForgotPasswordPage, LoginPage } from '@/pages/auth-pages';

export default function App() {
  return (
    <div className="petalia-admin">
      <AdminStoreProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route element={<DashboardLayout />}>
            <Route index element={<OverviewDashboard />} />
            <Route path="products" element={<ProductsManager />} />
            <Route path="inventory" element={<InventoryManager />} />
            <Route path="orders" element={<OrdersManager />} />
            <Route path="clients" element={<ClientsManager />} />
            <Route path="delivery-areas" element={<DeliveryAreasManager />} />
          </Route>
          {/* Old /admin/... URLs (including the removed Statistics page) land on Overview. */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AdminStoreProvider>
    </div>
  );
}
