import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { getCopyLocale } from '../data/content';
import type { Lang } from '../types';

interface ModalProps {
  open: boolean;
  lang: Lang;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
}

export function Modal({ open, lang, title, onClose, children, actions }: ModalProps) {
  const t = getCopyLocale(lang);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ks-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ajrak-dark/70 backdrop-blur-sm"
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-ajrak-cardDark text-ajrak-dark dark:text-slate-100 rounded-t-3xl sm:rounded-3xl shadow-2xl border border-ajrak-indigo/10 dark:border-white/10 p-6 pb-safe sm:pb-6 max-h-[90vh] overflow-y-auto space-y-4">
        <div className="sm:hidden w-10 h-1.5 rounded-full bg-slate-300 dark:bg-white/20 mx-auto -mt-2 mb-2" />
        <div className="flex items-start justify-between gap-3">
          <h3
            id="ks-modal-title"
            className="font-display text-2xl font-bold text-ajrak-indigo dark:text-white leading-snug"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.modal_close}
            className="min-w-[40px] min-h-[40px] -mt-1 -me-1 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/10 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-sm text-slate-700 dark:text-slate-200 space-y-3">{children}</div>

        {actions && <div className="flex flex-wrap justify-end gap-2 pt-2">{actions}</div>}
      </div>
    </div>
  );
}
