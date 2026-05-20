import { Search } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Cari task...' }) {
  return (
    <label className="relative block">
      <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-textSecondary" size={18} />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-line bg-cardBg py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/20"
      />
    </label>
  );
}
