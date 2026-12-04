import { useState } from 'react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { hasErrors, validateAreaForm } from '@/lib/petalia/validation';
import { Modal } from '../shared/modal';
import { Button, FormField } from '../shared/petalia-ui';

export function AreaFormModal({ area, onClose }) {
  const { addArea, updateArea } = useAdminStore();
  const isEditing = Boolean(area);
  const [values, setValues] = useState({
    name: area?.name ?? '',
    deliveryFee: area ? String(area.deliveryFee) : '',
    estimatedDeliveryTime: area?.estimatedDeliveryTime ?? '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateAreaForm(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    const data = {
      name: values.name.trim(),
      deliveryFee: Number(values.deliveryFee),
      estimatedDeliveryTime: values.estimatedDeliveryTime.trim(),
    };

    setIsSubmitting(true);
    const ok = isEditing ? await updateArea(area._id, data) : await addArea(data);
    setIsSubmitting(false);
    if (ok) onClose();
  };

  return (
    <Modal
      open
      title={isEditing ? 'Edit delivery area' : 'Add delivery area'}
      eyebrow="Delivery areas"
      showCloseButton={!isEditing}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4">
        <FormField label="Area name" error={errors.name}>
          <input className="pt-input" value={values.name} onChange={updateField('name')} aria-invalid={Boolean(errors.name)} />
        </FormField>
        <FormField label="Delivery fee (EGP)" error={errors.deliveryFee}>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            className="pt-input"
            value={values.deliveryFee}
            onChange={updateField('deliveryFee')}
            aria-invalid={Boolean(errors.deliveryFee)}
          />
        </FormField>
        <FormField label="Estimated delivery time" error={errors.estimatedDeliveryTime}>
          <input
            className="pt-input"
            placeholder="e.g. 45-60 min"
            value={values.estimatedDeliveryTime}
            onChange={updateField('estimatedDeliveryTime')}
            aria-invalid={Boolean(errors.estimatedDeliveryTime)}
          />
        </FormField>
        <div className="flex flex-wrap justify-end gap-3">
          <Button variant="alt" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add area'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
