import { X } from 'lucide-react';
import TaskForm from './TaskForm';

export default function TaskModal({ open, initialValues, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-line bg-cardBg shadow-soft card-top-highlight sm:rounded-xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-textPrimary">Tambah Task</h2>
            <p className="mt-0.5 text-xs text-textSecondary">Masukkan detail utama, lanjutkan dari daftar task.</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-md p-1.5 text-textSecondary hover:bg-surface2 hover:text-textPrimary transition-colors"
            aria-label="Tutup popup"
          >
            <X size={18} />
          </button>
        </div>
        <div className="overflow-y-auto p-5">
          <TaskForm initialValues={initialValues} variant="modal" onCancel={onClose} onSaved={onClose} />
        </div>
      </div>
    </div>
  );
}
