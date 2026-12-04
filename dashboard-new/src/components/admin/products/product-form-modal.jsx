import { useState } from 'react';
import { useAdminStore } from '@/lib/petalia/admin-store-context';
import { PRODUCT_ART_DEFAULTS, PRODUCT_ART_OPTIONS, PRODUCT_CATEGORIES } from '@/lib/petalia/constants';
import { hasErrors, validateProductForm } from '@/lib/petalia/validation';
import { Button, FormField } from '../shared/petalia-ui';
import { Modal } from '../shared/modal';

const GIFT_ART_VALUES = new Set(['chocolate', 'giftbox', 'candle', 'bear', 'card', 'mug']);

function getArtOptions(category) {
  return PRODUCT_ART_OPTIONS.filter((option) =>
    category === 'gift' ? GIFT_ART_VALUES.has(option.value) : !GIFT_ART_VALUES.has(option.value),
  );
}

function createInitialValues(product) {
  const category = product?.category ?? 'flower';
  const defaults = PRODUCT_ART_DEFAULTS[category] ?? PRODUCT_ART_DEFAULTS.flower;
  if (!product) {
    return {
      name: '',
      category,
      art: defaults.art,
      tint: defaults.tint,
      price: '',
      stock: '',
      imageUrl: '',
      description: '',
      isActive: 'true',
    };
  }
  return {
    name: product.name,
    category,
    art: getArtOptions(category).some((option) => option.value === product.art) ? product.art : defaults.art,
    tint: product.tint ?? defaults.tint,
    price: String(product.price),
    stock: String(product.stock),
    imageUrl: product.images?.[0] ?? '',
    description: product.description ?? '',
    isActive: String(product.isActive),
  };
}

export function ProductFormModal({ product, onClose }) {
  const { addProduct, updateProduct } = useAdminStore();
  const [values, setValues] = useState(() => createInitialValues(product));
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditing = Boolean(product);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setValues((current) => {
      if (field !== 'category') {
        return { ...current, [field]: value };
      }

      const currentDefaults = PRODUCT_ART_DEFAULTS[current.category] ?? PRODUCT_ART_DEFAULTS.flower;
      const nextDefaults = PRODUCT_ART_DEFAULTS[value] ?? PRODUCT_ART_DEFAULTS.flower;
      const nextArtOptions = getArtOptions(value);
      return {
        ...current,
        category: value,
        art: nextArtOptions.some((option) => option.value === current.art) ? current.art : nextDefaults.art,
        tint: current.tint === currentDefaults.tint ? nextDefaults.tint : current.tint,
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateProductForm(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    // The form edits the first image only; any extra images already on the product are kept.
    const extraImages = product?.images?.slice(1) ?? [];
    const imageUrl = values.imageUrl.trim();
    const data = {
      name: values.name.trim(),
      category: values.category,
      art: values.art,
      tint: values.tint,
      price: Number(values.price),
      stock: Number(values.stock),
      description: values.description.trim(),
      images: imageUrl ? [imageUrl, ...extraImages] : extraImages,
      isActive: values.isActive === 'true',
    };

    setIsSubmitting(true);
    const ok = isEditing ? await updateProduct(product._id, data) : await addProduct(data);
    setIsSubmitting(false);
    if (ok) onClose();
  };

  return (
    <Modal
      open
      title={isEditing ? 'Edit product' : 'Add product'}
      eyebrow="Products"
      wide
      showCloseButton={false}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 md:grid-cols-2">
        <FormField label="Product name" error={errors.name} className="md:col-span-2">
          <input className="pt-input" value={values.name} onChange={updateField('name')} aria-invalid={Boolean(errors.name)} />
        </FormField>

        <FormField label="Category">
          <select className="pt-select" value={values.category} onChange={updateField('category')}>
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Artwork">
          <select className="pt-select" value={values.art} onChange={updateField('art')}>
            {getArtOptions(values.category).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Background color">
          <input
            type="color"
            className="pt-input cursor-pointer"
            value={values.tint}
            onChange={updateField('tint')}
          />
        </FormField>

        <FormField label="Visibility">
          <select className="pt-select" value={values.isActive} onChange={updateField('isActive')}>
            <option value="true">Active (can be ordered)</option>
            <option value="false">Hidden (cannot be ordered)</option>
          </select>
        </FormField>

        <FormField label="Price (EGP)" error={errors.price}>
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="any"
            className="pt-input"
            value={values.price}
            onChange={updateField('price')}
            aria-invalid={Boolean(errors.price)}
          />
        </FormField>

        <FormField label="Stock quantity" error={errors.stock}>
          <input
            type="number"
            inputMode="numeric"
            min="0"
            step="1"
            className="pt-input"
            value={values.stock}
            onChange={updateField('stock')}
            aria-invalid={Boolean(errors.stock)}
          />
        </FormField>

        <FormField label="Image link (optional)" error={errors.imageUrl} className="md:col-span-2">
          <input
            type="url"
            inputMode="url"
            placeholder="https://..."
            className="pt-input"
            value={values.imageUrl}
            onChange={updateField('imageUrl')}
            aria-invalid={Boolean(errors.imageUrl)}
          />
        </FormField>

        <FormField label="Description (optional)" className="md:col-span-2">
          <textarea className="pt-textarea" value={values.description} onChange={updateField('description')} />
        </FormField>

        <div className="flex flex-wrap justify-end gap-3 md:col-span-2">
          <Button variant="alt" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : isEditing ? 'Save changes' : 'Add product'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
