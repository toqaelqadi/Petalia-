import { useState } from 'react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { getAreaName, getOrderSubtotal, sortOrdersNewestFirst } from '@/lib/petalia/analytics';
import { ORDER_STATUSES } from '@/lib/petalia/constants';
import { formatDate, formatEgp, formatTime } from '@/lib/petalia/format';
import { Modal } from '../shared/modal';
import { Button, EmptyState, FilterBar, OrderStatusBadge, Panel, TableWrapper } from '../shared/petalia-ui';

function OrderDetailsModal({ order, onClose }) {
  return (
    <Modal open title={order.orderNumber} eyebrow="Order details" wide largeCloseButton onClose={onClose}>
      <div className="grid gap-6 md:grid-cols-2">
        <dl className="pt-detail-list">
          <div>
            <dt>Client</dt>
            <dd>{order.client?.name ?? 'Unknown client'}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{order.client?.phone || '-'}</dd>
          </div>
          <div>
            <dt>Delivery area</dt>
            <dd>{getAreaName(order)}</dd>
          </div>
          <div>
            <dt>Shipping address</dt>
            <dd>{order.shippingAddress}</dd>
          </div>
          <div>
            <dt>Placed</dt>
            <dd>
              {formatDate(order.createdAt)} at {formatTime(order.createdAt)}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <OrderStatusBadge status={order.status} />
            </dd>
          </div>
        </dl>

        <div>
          <h3 className="pt-display mb-3 text-xl">Items</h3>
          <ul className="grid gap-3">
            {order.items.map((item) => (
              <li key={item.product} className="flex justify-between gap-4 border-b border-[var(--pt-line)] pb-3">
                <span>
                  {item.name} <span className="pt-muted">x {item.quantity}</span>
                </span>
                <span className="font-bold">{formatEgp(item.unitPrice * item.quantity)}</span>
              </li>
            ))}
            <li className="flex justify-between gap-4">
              <span className="pt-muted">Subtotal</span>
              <span>{formatEgp(getOrderSubtotal(order))}</span>
            </li>
            <li className="flex justify-between gap-4">
              <span className="pt-muted">Delivery fee</span>
              <span>{formatEgp(order.deliveryFee)}</span>
            </li>
            <li className="flex justify-between gap-4 text-lg font-bold">
              <span>Total</span>
              <span>{formatEgp(order.total)}</span>
            </li>
          </ul>
        </div>
      </div>
    </Modal>
  );
}

export function OrdersManager() {
  const { orders, updateOrderStatus } = useAdminStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleOrders = sortOrdersNewestFirst(orders).filter((order) => {
    const clientName = order.client?.name ?? '';
    const matchesQuery = order.orderNumber.toLowerCase().includes(normalizedQuery) || clientName.toLowerCase().includes(normalizedQuery);
    const matchesStatus = statusFilter === 'All' || order.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const selectedOrder = orders.find((order) => order._id === selectedOrderId);

  const handleStatusChange = async (order, status) => {
    setUpdatingOrderId(order._id);
    await updateOrderStatus(order._id, status);
    setUpdatingOrderId(null);
  };

  return (
    <div className="grid gap-6">
      <FilterBar>
        <input
          type="search"
          className="pt-input"
          placeholder="Search by order or client"
          aria-label="Search orders"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select className="pt-select" aria-label="Filter by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="All">All statuses</option>
          {ORDER_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </FilterBar>

      <Panel className="p-0">
        <TableWrapper label="Orders">
          {visibleOrders.length === 0 ? (
            <EmptyState>No orders match these filters.</EmptyState>
          ) : (
            <table className="pt-table">
              <thead>
                <tr>
                  <th scope="col">Order</th>
                  <th scope="col">Client</th>
                  <th scope="col">Placed</th>
                  <th scope="col">Area</th>
                  <th scope="col">Total</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Details</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleOrders.map((order) => (
                  <tr key={order._id}>
                    <td className="font-bold">{order.orderNumber}</td>
                    <td>{order.client?.name ?? 'Unknown client'}</td>
                    <td>
                      {formatDate(order.createdAt)}
                      <span className="pt-muted block text-sm">{formatTime(order.createdAt)}</span>
                    </td>
                    <td>{getAreaName(order)}</td>
                    <td>{formatEgp(order.total)}</td>
                    <td>
                      <select
                        className="pt-select min-w-40"
                        aria-label={`Status for order ${order.orderNumber}`}
                        value={order.status}
                        disabled={updatingOrderId === order._id}
                        onChange={(event) => handleStatusChange(order, event.target.value)}
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <div className="flex justify-end">
                        <Button variant="alt" size="sm" onClick={() => setSelectedOrderId(order._id)} aria-label={`View details for order ${order.orderNumber}`}>
                          Details
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </TableWrapper>
      </Panel>

      {selectedOrder && <OrderDetailsModal order={selectedOrder} onClose={() => setSelectedOrderId(null)} />}
    </div>
  );
}
