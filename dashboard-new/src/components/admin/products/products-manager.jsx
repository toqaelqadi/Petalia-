import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { getStockStatus } from '@/lib/petalia/analytics';
import { PRODUCT_CATEGORIES, categoryLabel } from '@/lib/petalia/constants';
import { formatEgp } from '@/lib/petalia/format';
import { ConfirmDialog } from '../shared/modal';
import { Badge, Button, EmptyState, FilterBar, Panel, StockStatusBadge, TableWrapper } from '../shared/petalia-ui';
import { ProductArt } from '../shared/product-art';
import { ProductFormModal } from './product-form-modal';

export function ProductsManager() {
  const { products, deleteProduct } = useAdminStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [editingProduct, setEditingProduct] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const normalizedQuery = query.trim().toLowerCase();
  const visibleProducts = products.filter(
    (product) =>
      (category === 'All' || product.category === category) && product.name.toLowerCase().includes(normalizedQuery),
  );

  const openCreateForm = () => {
    setEditingProduct(null);
    setIsFormOpen(true);
  };

  const openEditForm = (product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingProduct(null);
  };

  const confirmDelete = async () => {
    await deleteProduct(pendingDelete._id);
    setPendingDelete(null);
  };

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6">
      <FilterBar>
        <input
          type="search"
          className="pt-input"
          placeholder="Search products"
          aria-label="Search products"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select className="pt-select" aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="All">All categories</option>
          {PRODUCT_CATEGORIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Button onClick={openCreateForm} className="w-full md:w-auto">
          <Plus aria-hidden="true" className="size-5" />
          Add product
        </Button>
      </FilterBar>

      <Panel className="p-0">
        <TableWrapper label="Products">
          {visibleProducts.length === 0 ? (
            <EmptyState>No products match your search.</EmptyState>
          ) : (
            <table className="pt-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Price</th>
                  <th scope="col">Stock</th>
                  <th scope="col">Status</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {visibleProducts.map((product) => (
                  <tr key={product._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="pt-thumb">
                          <ProductArt product={product} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold">{product.name}</p>
                          {product.description && <p className="pt-muted max-w-xs truncate text-sm">{product.description}</p>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <Badge tone={product.category === 'gift' ? 'gold' : 'rose'}>{categoryLabel(product.category)}</Badge>
                    </td>
                    <td>{formatEgp(product.price)}</td>
                    <td>{product.stock}</td>
                    <td>
                      <div className="flex flex-wrap gap-2">
                        <StockStatusBadge status={getStockStatus(product.stock)} />
                        {!product.isActive && <Badge tone="neutral">Hidden</Badge>}
                      </div>
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <Button variant="alt" size="sm" onClick={() => openEditForm(product)} aria-label={`Edit ${product.name}`}>
                          <Pencil aria-hidden="true" className="size-4" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setPendingDelete(product)} aria-label={`Delete ${product.name}`}>
                          <Trash2 aria-hidden="true" className="size-4" />
                          Delete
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

      {isFormOpen && <ProductFormModal product={editingProduct} onClose={closeForm} />}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete product?"
        message={`${pendingDelete?.name ?? 'This product'} will be removed from the catalogue. This cannot be undone.`}
        confirmLabel="Delete product"
        tone="rose"
        largeCloseButton
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
