import { AlertCircle } from 'lucide-react';

export default function ConfirmModal({ open, title, description, onConfirm, onCancel }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-cardBg p-6 shadow-soft">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-danger/10 text-danger">
          <AlertCircle size={22} />
        </div>
        <h2 className="text-lg font-semibold text-textPrimary">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-textSecondary">{description}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-textMuted hover:bg-surface2">
            Batal
          </button>
          <button onClick={onConfirm} className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white hover:bg-danger/80">
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
}
