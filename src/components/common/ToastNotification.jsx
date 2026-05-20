import { AlertTriangle, Award, CheckCircle, Info, X, XCircle } from 'lucide-react';

export default function ToastNotification({ toast, onClose }) {
  const variants = {
    achievement: { icon: Award, iconClass: 'bg-gold/15 text-gold' },
    warning: { icon: AlertTriangle, iconClass: 'bg-warning/15 text-amber-300' },
    error: { icon: XCircle, iconClass: 'bg-danger/10 text-danger' },
    info: { icon: Info, iconClass: 'bg-primary/15 text-primaryHover' },
    success: { icon: CheckCircle, iconClass: 'bg-success/15 text-success' }
  };
  const variant = variants[toast.type] || variants.success;
  const Icon = variant.icon;

  return (
    <div className="animate-toast-in w-80 rounded-xl border border-line bg-cardBg p-4 shadow-soft card-top-highlight">
      <div className="flex gap-3">
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${variant.iconClass}`}>
          <Icon size={17} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-textPrimary">{toast.title}</p>
            <button
              onClick={onClose}
              className="rounded-md p-0.5 text-textSecondary hover:text-textPrimary transition-colors"
              aria-label="Tutup"
            >
              <X size={14} />
            </button>
          </div>
          {toast.message && (
            <p className="mt-0.5 text-xs leading-relaxed text-textSecondary">{toast.message}</p>
          )}
        </div>
      </div>
    </div>
  );
}
