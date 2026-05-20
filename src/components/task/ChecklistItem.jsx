import { Check, Pencil, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export default function ChecklistItem({ item, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title);

  const save = () => {
    const nextTitle = title.trim();
    if (!nextTitle) return;
    onUpdate(item, { title: nextTitle });
    setEditing(false);
  };

  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-cardBg px-3 py-2">
      <button onClick={() => onToggle(item)} className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${item.is_completed ? 'border-success bg-success text-white' : 'border-lineStrong text-transparent hover:border-primary hover:text-primary'}`}>
        <Check size={15} />
      </button>
      {editing ? (
        <input value={title} onChange={(event) => setTitle(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-line px-3 py-1.5 text-sm outline-none focus:border-primary" autoFocus />
      ) : (
        <span className={`min-w-0 flex-1 text-sm ${item.is_completed ? 'text-textSecondary line-through' : 'text-textPrimary'}`}>{item.title}</span>
      )}
      {editing ? (
        <div className="flex items-center gap-1">
          <button onClick={save} className="rounded-lg p-1.5 text-success hover:bg-success/10"><Check size={16} /></button>
          <button onClick={() => setEditing(false)} className="rounded-lg p-1.5 text-textSecondary hover:bg-surface2"><X size={16} /></button>
        </div>
      ) : (
        <div className="flex items-center gap-1">
          <button onClick={() => setEditing(true)} className="rounded-lg p-1.5 text-textSecondary hover:bg-primary/10 hover:text-primary"><Pencil size={16} /></button>
          <button onClick={() => onDelete(item)} className="rounded-lg p-1.5 text-textSecondary hover:bg-danger/10 hover:text-danger"><Trash2 size={16} /></button>
        </div>
      )}
    </div>
  );
}
