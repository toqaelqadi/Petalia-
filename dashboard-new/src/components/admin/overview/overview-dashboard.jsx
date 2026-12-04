import { Ban, Boxes, PackageCheck, ShoppingBag, Users, Wallet } from 'lucide-react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { getAreaName, getBestSellingProducts, getOrdersByMonth, getRequestedAreas, getRevenueByMonth, sortOrdersNewestFirst } from '@/lib/petalia/analytics';
import { formatEgp } from '@/lib/petalia/format';
import { BarChart, ChartPanel, HorizontalBars, StatCard } from '../shared/charts';
import { OrderStatusBadge, TableWrapper } from '../shared/petalia-ui';

const percentage = (part, whole) => (whole === 0 ? '0%' : `${Math.round((part / whole) * 100)}%`);

export function OverviewDashboard() {
  const { orders, clients, overview } = useAdminStore();
  if (!overview) return null;

  // Headline numbers come from GET /api/dashboard/overview; the charts are built from GET /api/orders.
  const blockedClients = clients.filter((client) => client.isBlocked).length;
  const averageOrder = overview.deliveredOrders === 0 ? 0 : Math.round(overview.totalRevenue / overview.deliveredOrders);
  const recentOrders = sortOrdersNewestFirst(orders).slice(0, 5);
  const bestSellers = getBestSellingProducts(orders).map((item) => ({ label: item.name, value: item.quantity }));

  return (
    <div className="grid min-w-0 gap-6">
      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total revenue"
          value={formatEgp(overview.totalRevenue)}
          hint={`Delivered orders · avg ${formatEgp(averageOrder)}`}
          icon={Wallet}
          tone="rose"
        />
        <StatCard label="Orders" value={overview.totalOrders} hint={`${overview.pendingOrders} pending`} icon={ShoppingBag} tone="lilac" />
        <StatCard label="Delivered" value={overview.deliveredOrders} hint={`of ${overview.totalOrders} orders`} icon={PackageCheck} tone="leaf" />
        <StatCard
          label="Cancellation rate"
          value={percentage(overview.cancelledOrders, overview.totalOrders)}
          hint={`${overview.cancelledOrders} cancelled`}
          icon={Ban}
          tone="danger"
        />
        <StatCard label="Clients" value={overview.totalClients} hint={`${blockedClients} blocked`} icon={Users} tone="gold" />
        <StatCard
          label="Stock alerts"
          value={overview.lowStockProducts + overview.outOfStockProducts}
          hint={`${overview.lowStockProducts} low · ${overview.outOfStockProducts} out of stock`}
          icon={Boxes}
          tone="orange"
        />
      </section>

      <section aria-label="Monthly trends" className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Revenue by month" description="Delivered orders, last six months. Highest month highlighted.">
          <BarChart data={getRevenueByMonth(orders)} ariaLabel="Monthly revenue in EGP" />
        </ChartPanel>
        <ChartPanel title="Orders by month" description="All orders placed in the last six months, including cancelled.">
          <BarChart data={getOrdersByMonth(orders)} ariaLabel="Orders placed per month" formatValue={(value) => String(value)} />
        </ChartPanel>
      </section>

      <section aria-label="Products and areas" className="grid gap-6 xl:grid-cols-2">
        <ChartPanel title="Best sellers" description="Units ordered, top five products (cancelled orders excluded).">
          <HorizontalBars items={bestSellers} formatValue={(value) => `${value} sold`} emptyLabel="No product sales yet." />
        </ChartPanel>
        <ChartPanel title="Requests by area" description="Orders per delivery area (cancelled orders excluded).">
          <HorizontalBars items={getRequestedAreas(orders)} formatValue={(value) => `${value} orders`} emptyLabel="No deliveries requested yet." />
        </ChartPanel>
      </section>

      <ChartPanel title="Recent orders" description="The five latest orders.">
        {recentOrders.length === 0 ? (
          <p className="pt-muted">No orders yet.</p>
        ) : (
          <TableWrapper label="Recent orders">
            <table className="pt-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Client</th>
                  <th scope="col">Area</th>
                  <th scope="col">Total</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="font-bold">{order.orderNumber}</td>
                    <td>{order.client?.name ?? 'Unknown client'}</td>
                    <td>{getAreaName(order)}</td>
                    <td>{formatEgp(order.total)}</td>
                    <td>
                      <OrderStatusBadge status={order.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TableWrapper>
        )}
      </ChartPanel>
    </div>
  );
}
