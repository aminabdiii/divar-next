'use client';

import type { ReactNode } from 'react';

import { Modal } from '@/components/ui/modal';
import { Spinner } from '@/components/ui/states';
import { cn } from '@/lib/utils/cn';

type AdminFormModalProps = {
  title: string;
  onClose: () => void;
  formId: string;
  pending: boolean;
  wide?: boolean;
  submitLabel?: string;
  children: ReactNode;
};

export function AdminFormModal({
  title,
  onClose,
  formId,
  pending,
  wide = false,
  submitLabel = 'تایید',
  children,
}: AdminFormModalProps) {
  return (
    <Modal
      open
      onClose={onClose}
      title={title}
      panelClassName={cn('admin-modal-panel', wide && 'admin-modal-panel--wide')}
      fullscreenOnMobile
      footer={
        <>
          <button type="button" className="btn btn--outline" onClick={onClose} disabled={pending}>
            انصراف
          </button>
          <button type="submit" form={formId} className="btn btn--primary" disabled={pending}>
            {pending ? <Spinner className="spinner--light" /> : submitLabel}
          </button>
        </>
      }
    >
      {children}
    </Modal>
  );
}
