import { useEffect, useId } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './petalia-ui';

export function Modal({ open, title, eyebrow, wide = false, showCloseButton = true, largeCloseButton = false, onClose, children }) {
  const titleId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    addEventListener('keydown', handleKeyDown);
    return () => removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="pt-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className={cn('pt-modal', wide && 'pt-modal--wide')}>
        {eyebrow && <p className="pt-eyebrow">{eyebrow}</p>}
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2 id={titleId} className="pt-display text-3xl">
            {title}
          </h2>
          {showCloseButton && (
            <Button
              variant="ghost"
              size="icon"
              className={largeCloseButton ? 'pt-modal__close--large' : undefined}
              onClick={onClose}
              aria-label="Close dialog"
            >
              ×
            </Button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, cancelLabel = 'Cancel', tone = 'danger', largeCloseButton = false, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} largeCloseButton={largeCloseButton} onClose={onCancel}>
      <p className="mb-6 text-lg">{message}</p>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="alt" onClick={onCancel}>
          {cancelLabel}
        </Button>
        <Button variant={tone} onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
