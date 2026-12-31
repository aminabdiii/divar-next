'use client';

import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { Modal } from '@/components/ui/modal';
import { cn } from '@/lib/utils/cn';

type DialogTone = 'success' | 'warning' | 'error' | 'info';

type AlertOptions = {
  title: string;
  message?: string;
  buttonLabel?: string;
  tone?: DialogTone;
  onClose?: () => void;
};

type ConfirmOptions = {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: DialogTone;
  danger?: boolean;
};

type DialogRequest =
  | ({ kind: 'alert'; resolve: () => void } & AlertOptions)
  | ({ kind: 'confirm'; resolve: (confirmed: boolean) => void } & ConfirmOptions);

type DialogContextValue = {
  alert: (options: AlertOptions | string) => Promise<void>;
  confirm: (options: ConfirmOptions | string) => Promise<boolean>;
};

const DialogContext = createContext<DialogContextValue | null>(null);

const toneIcons: Record<DialogTone, ReactNode> = {
  success: <CheckCircle2 size={38} aria-hidden="true" />,
  warning: <AlertTriangle size={38} aria-hidden="true" />,
  error: <XCircle size={38} aria-hidden="true" />,
  info: <Info size={38} aria-hidden="true" />,
};

export function DialogProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<DialogRequest[]>([]);
  const current = queue[0] ?? null;

  const alert = useCallback((options: AlertOptions | string) => {
    const normalized: AlertOptions = typeof options === 'string' ? { title: options } : options;
    return new Promise<void>((resolve) => {
      setQueue((items) => [...items, { ...normalized, kind: 'alert', resolve }]);
    });
  }, []);

  const confirm = useCallback((options: ConfirmOptions | string) => {
    const normalized: ConfirmOptions = typeof options === 'string' ? { title: options } : options;
    return new Promise<boolean>((resolve) => {
      setQueue((items) => [...items, { ...normalized, kind: 'confirm', resolve }]);
    });
  }, []);

  const value = useMemo(() => ({ alert, confirm }), [alert, confirm]);

  const closeCurrent = (confirmed: boolean) => {
    if (!current) return;
    if (current.kind === 'alert') current.resolve();
    else current.resolve(confirmed);
    setQueue((items) => items.slice(1));
  };

  const tone = current?.tone ?? (current?.kind === 'confirm' ? 'warning' : 'info');

  return (
    <DialogContext.Provider value={value}>
      {children}
      <Modal
        open={Boolean(current)}
        onClose={() => closeCurrent(false)}
        hideCloseButton
        panelClassName="dialog-panel"
        overlayClassName="dialog-overlay"
      >
        {current ? (
          <div className="dialog-content">
            <div className={cn('dialog-icon', `dialog-icon--${tone}`)}>{toneIcons[tone]}</div>
            <h2 className="dialog-title">{current.title}</h2>
            {current.message ? <p className="dialog-message">{current.message}</p> : null}
            <div className="dialog-actions">
              {current.kind === 'confirm' ? (
                <button
                  type="button"
                  className="btn btn--outline dialog-button"
                  onClick={() => closeCurrent(false)}
                >
                  {current.cancelLabel ?? 'خیر'}
                </button>
              ) : null}
              <button
                type="button"
                className={cn(
                  'btn dialog-button',
                  current.kind === 'confirm' && current.danger
                    ? 'btn--danger'
                    : 'btn--primary',
                )}
                onClick={() => closeCurrent(true)}
                data-autofocus
              >
                {current.kind === 'alert'
                  ? (current.buttonLabel ?? 'تایید')
                  : (current.confirmLabel ?? 'بله')}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>
    </DialogContext.Provider>
  );
}

export function useDialog() {
  const context = useContext(DialogContext);
  if (!context) throw new Error('useDialog must be used inside DialogProvider');
  return context;
}
