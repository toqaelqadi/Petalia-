import { useCallback, useEffect, useState } from 'react';
import { productsApi } from '@/lib/api';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { STOCK_STATUSES, categoryLabel } from '@/lib/petalia/constants';
import { StatCard } from '../shared/charts';
import { Badge, Button, EmptyState, FilterBar, Panel, StockStatusBadge, TableWrapper } from '../shared/petalia-ui';
import { ProductArt } from '../shared/product-art';

function StockRow({ row, product, onSave }) {
  const parsedStock = Number(row.stock);
  const currentStock = Number.isInteger(parsedStock) && parsedStock >= 0 ? parsedStock : 0;
  const [draft, setDraft] = useState(String(currentStock));
  const [isSaving, setIsSaving] = useState(false);
  const draftNumber = Number(draft);
  const isValidDraft = draft.trim() !== '' && Number.isInteger(draftNumber) && draftNumber >= 0;
  const hasChanged = isValidDraft && draftNumber !== currentStock;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!hasChanged) return;
    setIsSaving(true);
    try {
      await onSave(row._id, draftNumber);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <tr>
      <td>
        <div className="flex items-center gap-3">
          <div className="pt-thumb">
            <ProductArt product={product ?? row} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold">{row.name}</span>
            {!row.isActive && <Badge tone="neutral">Hidden</Badge>}
          </div>
        </div>
      </td>
      <td>{categoryLabel(row.category)}</td>
      <td>{currentStock}</td>
      <td>
        <StockStatusBadge status={row.stockStatus} />
      </td>
      <td>
        <form className="flex items-center justify-end gap-2" onSubmit={handleSubmit}>
          <input
            type="number"
            min="0"
            step="1"
            inputMode="numeric"
            className="pt-input w-24"
            aria-label={`New stock quantity for ${row.name}`}
            aria-invalid={!isValidDraft}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit" variant="alt" size="sm" disabled={!hasChanged || isSaving}>
            Update
          </Button>
        </form>
      </td>
    </tr>
  );
}

export function InventoryManager() {
  const { products, updateStock } = useAdminStore();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');

  // Rows (with stockStatus) come from GET /api/products/inventory.
  const loadInventory = useCallback(() => {
    productsApi
      .inventory()
      .then((inventory) => {
        setRows(inventory);
        setError(null);
      })
      .catch((requestError) => {
        if (requestError.status !== 401) setError(requestError.message);
      });
  }, []);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const retryInventory = () => {
    setError(null);
    loadInventory();
  };

  const handleSave = async (id, stock) => {
    const updated = await updateStock(id, stock);
    if (updated) {
      setRows((current) => current.map((row) => (row._id === id ? { ...row, stock: updated.stock, stockStatus: updated.stockStatus } : row)));
    }
  };

  if (error) {
    return (
      <Panel className="mx-auto grid max-w-lg gap-4 text-center">
        <h2 className="pt-display text-2xl">Could not load inventory</h2>
        <p className="pt-muted">{error}</p>
        <Button onClick={retryInventory} className="justify-self-center">
          Try again
        </Button>
      </Panel>
    );
  }
  if (!rows) {
    return (
      <p className="pt-muted py-16 text-center" role="status">
        Loading inventory…
      </p>
    );
  }

  const productById = new Map(products.map((product) => [product._id, product]));
  const statusCounts = STOCK_STATUSES.map((status) => ({
    status,
    count: rows.filter((row) => row.stockStatus === status).length,
  }));
  const visibleRows = rows.filter((row) => statusFilter === 'All' || row.stockStatus === statusFilter);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {statusCounts.map(({ status, count }) => (
          <StatCard key={status} label={status} value={count} hint={count === 1 ? 'product' : 'products'} />
        ))}
      </div>

      <FilterBar>
        <select className="pt-select" aria-label="Filter by stock status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option value="All">All stock levels</option>
          {STOCK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </FilterBar>

      <Panel className="p-0">
        <TableWrapper label="Inventory">
          {visibleRows.length === 0 ? (
            <EmptyState>No products in this stock level.</EmptyState>
          ) : (
            <table className="pt-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Current stock</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Update stock</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row) => (
                  // The key includes the stock so the input resets when the saved value changes.
                  <StockRow key={`${row._id}-${row.stock}`} row={row} product={productById.get(row._id)} onSave={handleSave} />
                ))}
              </tbody>
            </table>
          )}
        </TableWrapper>
      </Panel>
    </div>
  );
}
