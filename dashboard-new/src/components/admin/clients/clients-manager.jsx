import { useState } from 'react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { getClientOrders, getClientStats, getClientStatus } from '@/lib/petalia/analytics';
import { CLIENT_STATUSES } from '@/lib/petalia/constants';
import { formatDate, formatEgp, formatTime } from '@/lib/petalia/format';
import { ConfirmDialog, Modal } from '../shared/modal';
import { Button, ClientStatusBadge, EmptyState, FilterBar, OrderStatusBadge, Panel, TableWrapper } from '../shared/petalia-ui';

function ClientHistoryModal({ client, orders, onClose }) {
  const clientOrders = getClientOrders(client._id, orders);
  const stats = getClientStats(client._id, orders);

  return (
    <Modal open title={client.name} eyebrow="Client history" wide largeCloseButton onClose={onClose}>
      <div className="grid gap-6">
        <dl className="pt-detail-list md:grid-cols-2">
          <div>
            <dt>Email</dt>
            <dd>{client.email || '-'}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{client.phone || '-'}</dd>
          </div>
          <div>
            <dt>Registered</dt>
            <dd>{formatDate(client.createdAt)}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{getClientStatus(client)}</dd>
          </div>
          <div>
            <dt>Orders</dt>
            <dd>{stats.orderCount}</dd>
          </div>
          <div>
            <dt>Total spent</dt>
            <dd>{formatEgp(stats.totalSpent)}</dd>
          </div>
        </dl>

        <div>
          <h3 className="pt-display mb-3 text-xl">Order history</h3>
          {clientOrders.length === 0 ? (
            <EmptyState>This client has not placed any orders yet.</EmptyState>
          ) : (
            <ul className="grid gap-3">
              {clientOrders.map((order) => (
                <li key={order._id} className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pt-line)] pb-3">
                  <div>
                    <p className="font-bold">{order.orderNumber}</p>
                    <p className="pt-muted text-sm">
                      {formatDate(order.createdAt)} at {formatTime(order.createdAt)} · {order.items.map((item) => `${item.name} x${item.quantity}`).join(', ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={order.status} />
                    <span className="font-bold">{formatEgp(order.total)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function ClientsManager() {
  const { clients, orders, setClientBlocked } = useAdminStore();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [historyClientId, setHistoryClientId] = useState(null);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleClients = clients.filter((client) => {
    const matchesQuery = [client.name, client.email, client.phone].some((field) => (field ?? '').toLowerCase().includes(normalizedQuery));
    const matchesStatus = statusFilter === 'All' || getClientStatus(client) === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const historyClient = clients.find((client) => client._id === historyClientId);
  const isBlocking = pendingStatusChange?.status === 'Active' ? false : true;

  const confirmStatusChange = async () => {
    await setClientBlocked(pendingStatusChange.client._id, pendingStatusChange.status === 'Blocked');
    setPendingStatusChange(null);
  };

  return (
    <div className="grid gap-6">
      <FilterBar>
        <input
          type="search"
          className="pt-input"
          placeholder="Search by name, email or phone"
          aria-label="Search clients"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select className="pt-select" aria-label="Filter by client status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="All">All clients</option>
          {CLIENT_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </FilterBar>

      <Panel className="p-0">
        <TableWrapper label="Clients">
          {visibleClients.length === 0 ? (
            <EmptyState>No clients match these filters.</EmptyState>
          ) : (
            <table className="pt-table">
              <thead>
                <tr>
                  <th scope="col">Client</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Registered</th>
                  <th scope="col">Orders</th>
                  <th scope="col">Total spent</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleClients.map((client) => {
                  const stats = getClientStats(client._id, orders);
                  const isActive = !client.isBlocked;
                  return (
                    <tr key={client._id}>
                      <td>
                        <p className="font-bold">{client.name}</p>
                        <p className="pt-muted text-sm">{client.email || '-'}</p>
                      </td>
                      <td>{client.phone || '-'}</td>
                      <td>{formatDate(client.createdAt)}</td>
                      <td>{stats.orderCount}</td>
                      <td>{formatEgp(stats.totalSpent)}</td>
                      <td>
                        <ClientStatusBadge status={getClientStatus(client)} />
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <Button variant="alt" size="sm" onClick={() => setHistoryClientId(client._id)} aria-label={`View order history for ${client.name}`}>
                            History
                          </Button>
                          <Button
                            variant={isActive ? 'ghost' : 'alt'}
                            size="sm"
                            onClick={() => setPendingStatusChange({ client, status: isActive ? 'Blocked' : 'Active' })}
                            aria-label={`${isActive ? 'Block' : 'Unblock'} ${client.name}`}
                          >
                            {isActive ? 'Block' : 'Unblock'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </TableWrapper>
      </Panel>

      {historyClient && <ClientHistoryModal client={historyClient} orders={orders} onClose={() => setHistoryClientId(null)} />}

      <ConfirmDialog
        open={Boolean(pendingStatusChange)}
        title={isBlocking ? `Block ${pendingStatusChange?.client.name}?` : `Unblock ${pendingStatusChange?.client.name}?`}
        message={
          isBlocking
            ? 'Blocked clients cannot place new orders until they are unblocked. Their existing orders are kept.'
            : 'This client will be able to place orders again.'
        }
        confirmLabel={isBlocking ? 'Block client' : 'Unblock client'}
        tone={isBlocking ? 'rose' : 'gold'}
        largeCloseButton
        onConfirm={confirmStatusChange}
        onCancel={() => setPendingStatusChange(null)}
      />
    </div>
  );
}
