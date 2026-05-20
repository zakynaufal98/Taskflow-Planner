import { AlertTriangle, CheckCircle, Clock, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PRIORITIES, STATUSES } from '../../data/constants';
import { formatDate } from '../../utils/dateHelpers';
import ProgressBar from '../common/ProgressBar';

export default function TaskCard({ task, onToggleComplete, onDelete }) {
  const status = STATUSES.find((item) => item.value === task.status) || STATUSES[0];
  const priority = PRIORITIES.find((item) => item.value === task.priority) || PRIORITIES[1];
  const checklists = task.task_checklists || [];
  const checklistDone = checklists.filter((item) => item.is_completed).length;
  const completed = task.status === 'completed';
  const dueState = getDueState(task);

  return (
    <article
      className={`group rounded-xl border p-4 transition-colors ${
        completed
          ? 'border-success/20 bg-success/5'
          : 'border-line bg-cardBg hover:border-lineStrong'
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => onToggleComplete(task, !completed)}
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
            completed
              ? 'border-success bg-success text-white'
              : 'border-lineStrong text-transparent hover:border-primary hover:text-primary'
          }`}
          aria-label="Tandai selesai"
        >
          <CheckCircle size={13} />
        </button>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link
              to={`/tasks/${task.id}`}
              className={`text-sm font-semibold transition-colors hover:text-primary ${
                completed ? 'text-textSecondary line-through' : 'text-textPrimary'
              }`}
            >
              {task.title}
            </Link>
            <Badge style={{ backgroundColor: status.bg, color: status.text }}>{status.label}</Badge>
            <Badge className={priority.color}>{priority.label}</Badge>
            {dueState && (
              <Badge className={dueState.className}>
                <AlertTriangle size={10} />
                {dueState.label}
              </Badge>
            )}
            <Badge className="bg-surface3 text-textSecondary">{task.task_type}</Badge>
          </div>

          {task.description && (
            <p className="mt-1.5 line-clamp-1 text-xs leading-relaxed text-textSecondary">
              {task.description}
            </p>
          )}

          <div className="mt-3">
            <ProgressBar value={task.progress} />
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-textTertiary">
            <span className="inline-flex items-center gap-1">
              <Clock size={11} />
              {formatDate(task.due_date)}
            </span>
            {checklists.length > 0 && (
              <span className={checklistDone === checklists.length ? 'text-success' : ''}>
                {checklistDone}/{checklists.length} checklist
              </span>
            )}
            {task.category && <span className="capitalize">{task.category}</span>}
          </div>
        </div>

        {/* Actions visible on hover */}
        <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
          <Link
            to={`/tasks/${task.id}/edit`}
            className="rounded-md p-1.5 text-textSecondary transition-colors hover:bg-primary/10 hover:text-primary"
            aria-label="Edit task"
          >
            <Pencil size={14} />
          </Link>
          <button
            onClick={() => onDelete(task)}
            className="rounded-md p-1.5 text-textSecondary transition-colors hover:bg-danger/10 hover:text-danger"
            aria-label="Hapus task"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>
    </article>
  );
}

function Badge({ children, className, style }) {
  return (
    <span
      style={style}
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${className || ''}`}
    >
      {children}
    </span>
  );
}

function getDueState(task) {
  if (!task.due_date || task.status === 'completed') return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(task.due_date);
  due.setHours(0, 0, 0, 0);
  const diffDays = Math.round((due - today) / 86400000);

  if (diffDays < 0) return { label: 'Terlambat', className: 'bg-danger/10 text-red-300' };
  if (diffDays === 0) return { label: 'Hari ini', className: 'bg-warning/15 text-amber-300' };
  if (diffDays === 1) return { label: 'Besok', className: 'bg-primary/10 text-primaryHover' };
  if (diffDays <= 3) return { label: `${diffDays}h lagi`, className: 'bg-primary/10 text-primaryHover' };
  return null;
}
