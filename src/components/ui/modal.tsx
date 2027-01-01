'use client';

import { X } from 'lucide-react';
import { useCallback, useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

import { cn } from '@/lib/utils/cn';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
  overlayClassName?: string;
  panelClassName?: string;
  hideCloseButton?: boolean;
  closeLabel?: string;
  describedBy?: string;
  fullscreenOnMobile?: boolean;
};

type BodyLockSnapshot = {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyPaddingInlineEnd: string;
  scrollbarWidth: string;
};

const openModals: symbol[] = [];
let bodyLockSnapshot: BodyLockSnapshot | null = null;

function lockBodyScroll() {
  if (typeof document === 'undefined' || bodyLockSnapshot) return;
  const html = document.documentElement;
  const body = document.body;
  const scrollbarWidth = Math.max(0, window.innerWidth - html.clientWidth);
  const computedPadding = Number.parseFloat(window.getComputedStyle(body).paddingInlineEnd) || 0;

  bodyLockSnapshot = {
    htmlOverflow: html.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPaddingInlineEnd: body.style.paddingInlineEnd,
    scrollbarWidth: html.style.getPropertyValue('--modal-scrollbar-width'),
  };

  html.style.overflow = 'hidden';
  body.style.overflow = 'hidden';
  if (scrollbarWidth > 0) {
    body.style.paddingInlineEnd = `${computedPadding + scrollbarWidth}px`;
    html.style.setProperty('--modal-scrollbar-width', `${scrollbarWidth}px`);
  }
  html.classList.add('modal-scroll-locked');
}

function unlockBodyScroll() {
  if (typeof document === 'undefined' || !bodyLockSnapshot) return;
  const html = document.documentElement;
  const body = document.body;
  const snapshot = bodyLockSnapshot;
  bodyLockSnapshot = null;

  html.style.overflow = snapshot.htmlOverflow;
  body.style.overflow = snapshot.bodyOverflow;
  body.style.paddingInlineEnd = snapshot.bodyPaddingInlineEnd;
  if (snapshot.scrollbarWidth) {
    html.style.setProperty('--modal-scrollbar-width', snapshot.scrollbarWidth);
  } else {
    html.style.removeProperty('--modal-scrollbar-width');
  }
  html.classList.remove('modal-scroll-locked');
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  className,
  overlayClassName,
  panelClassName,
  hideCloseButton = false,
  closeLabel = 'بستن',
  describedBy,
  fullscreenOnMobile = false,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;
    const modalId = Symbol('modal');
    openModals.push(modalId);
    if (openModals.length === 1) lockBodyScroll();

    const previouslyFocused = document.activeElement as HTMLElement | null;

    const panel = panelRef.current;
    if (panel) {
      const preferred = panel.querySelector<HTMLElement>('[data-autofocus]');
      const first = preferred ?? panel.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (first ?? panel).focus({ preventScroll: true });
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (openModals[openModals.length - 1] !== modalId) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const currentPanel = panelRef.current;
      if (!currentPanel) return;
      const focusable = Array.from(
        currentPanel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.offsetParent !== null || element === document.activeElement);
      if (focusable.length === 0) {
        event.preventDefault();
        currentPanel.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === currentPanel)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      const index = openModals.indexOf(modalId);
      if (index !== -1) openModals.splice(index, 1);
      if (openModals.length === 0) unlockBodyScroll();
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [open]);

  const handleOverlayMouseDown = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (event.target === event.currentTarget) onClose();
    },
    [onClose],
  );

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className={cn(
        'modal-overlay',
        fullscreenOnMobile && 'modal-overlay--fullscreen-mobile',
        overlayClassName,
      )}
      onMouseDown={handleOverlayMouseDown}
      role="presentation"
    >
      <div
        ref={panelRef}
        className={cn(
          'modal-panel',
          fullscreenOnMobile && 'modal-panel--fullscreen-mobile',
          className,
          panelClassName,
        )}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={describedBy}
        tabIndex={-1}
      >
        {title ? (
          <div className="modal-header">
            <h2 id={titleId} className="modal-title">
              {title}
            </h2>
            {!hideCloseButton ? (
              <button type="button" className="modal-close" onClick={onClose} aria-label={closeLabel}>
                <X size={22} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : !hideCloseButton ? (
          <button
            type="button"
            className="modal-close modal-close--floating"
            onClick={onClose}
            aria-label={closeLabel}
          >
            <X size={22} aria-hidden="true" />
          </button>
        ) : null}
        <div className="modal-body">{children}</div>
        {footer ? <div className="modal-footer">{footer}</div> : null}
      </div>
    </div>,
    document.body,
  );
}
