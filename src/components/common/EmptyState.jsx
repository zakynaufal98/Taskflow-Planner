import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmptyState({ title = 'Belum ada task untuk periode ini.', description = 'Mulai tambahkan task pertamamu.', actionTo = '/tasks/add', onAction, actionLabel = 'Tambah Task' }) {
  return (
    <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-line bg-cardBg p-8 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <Plus size={24} />
      </div>
      <h3 className="text-lg font-semibold text-textPrimary">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-textSecondary">{description}</p>
      {onAction ? (
        <button onClick={onAction} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primaryHover">
          <Plus size={18} />
          {actionLabel}
        </button>
      ) : (
        <Link to={actionTo} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primaryHover">
          <Plus size={18} />
          {actionLabel}
        </Link>
      )}
    </div>
  );
}
