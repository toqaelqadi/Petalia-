import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { formatEgp } from '@/lib/petalia/format';
import { ConfirmDialog } from '../shared/modal';
import { Badge, Button, EmptyState, Panel, Switch, TableWrapper } from '../shared/petalia-ui';
import { AreaFormModal } from './area-form-modal';

export function DeliveryAreasManager() {
  const { areas, deleteArea, toggleAreaActive } = useAdminStore();
  const [editingArea, setEditingArea] = useState(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);

  const openCreateForm = () => {
    setEditingArea(null);
    setIsFormOpen(true);
  };

  const openEditForm = (area) => {
    setEditingArea(area);
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingArea(null);
  };

  const confirmDelete = async () => {
    await deleteArea(pendingDelete._id);
    setPendingDelete(null);
  };

  return (
    <div className="grid gap-6">
      <div className="flex justify-end">
        <Button onClick={openCreateForm} className="w-full md:w-auto">
          <Plus aria-hidden="true" className="size-5" />
          Add delivery area
        </Button>
      </div>

      <Panel className="p-0">
        <TableWrapper label="Delivery areas">
          {areas.length === 0 ? (
            <EmptyState>No delivery areas yet. Add one to start taking orders for it.</EmptyState>
          ) : (
            <table className="pt-table">
              <thead>
                <tr>
                  <th scope="col">Area</th>
                  <th scope="col">Delivery fee</th>
                  <th scope="col">Estimated time</th>
                  <th scope="col">Accepting orders</th>
                  <th scope="col">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {areas.map((area) => (
                  <tr key={area._id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="font-bold">{area.name}</span>
                        {!area.isActive && <Badge tone="neutral">Paused</Badge>}
                      </div>
                    </td>
                    <td>{formatEgp(area.deliveryFee)}</td>
                    <td>{area.estimatedDeliveryTime}</td>
                    <td>
                      <Switch
                        checked={area.isActive}
                        onChange={() => toggleAreaActive(area._id)}
                        label={`Accepting orders for ${area.name}`}
                      />
                    </td>
                    <td>
                      <div className="flex justify-end gap-2">
                        <Button variant="alt" size="sm" onClick={() => openEditForm(area)} aria-label={`Edit ${area.name}`}>
                          <Pencil aria-hidden="true" className="size-4" />
                          Edit
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setPendingDelete(area)} aria-label={`Delete ${area.name}`}>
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

      {isFormOpen && <AreaFormModal area={editingArea} onClose={closeForm} />}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete delivery area?"
        message={`${pendingDelete?.name ?? 'This area'} will no longer be offered at checkout. Past orders keep their recorded area.`}
        confirmLabel="Delete area"
        tone="rose"
        largeCloseButton
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
