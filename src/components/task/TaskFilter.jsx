import { CATEGORIES, PRIORITIES, STATUSES } from '../../data/constants';

export default function TaskFilter({ filters, onChange }) {
  const update = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="grid gap-3 sm:grid-cols-4">
      <select value={filters.status || ''} onChange={(event) => update('status', event.target.value)} className="rounded-xl border border-line bg-cardBg px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/20">
        <option value="">Semua status</option>
        {STATUSES.map((status) => (
          <option key={status.value} value={status.value}>{status.label}</option>
        ))}
      </select>
      <select value={filters.priority || ''} onChange={(event) => update('priority', event.target.value)} className="rounded-xl border border-line bg-cardBg px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/20">
        <option value="">Semua prioritas</option>
        {PRIORITIES.map((priority) => (
          <option key={priority.value} value={priority.value}>{priority.label}</option>
        ))}
      </select>
      <select value={filters.category || ''} onChange={(event) => update('category', event.target.value)} className="rounded-xl border border-line bg-cardBg px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/20">
        <option value="">Semua kategori</option>
        {CATEGORIES.map((category) => (
          <option key={category.value} value={category.value}>{category.label}</option>
        ))}
      </select>
      <select value={filters.assignee || ''} onChange={(event) => update('assignee', event.target.value)} className="rounded-xl border border-line bg-cardBg px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-4 focus:ring-primary/20">
        <option value="">Semua assignee</option>
        <option value="me">Tugas saya</option>
      </select>
    </div>
  );
}
