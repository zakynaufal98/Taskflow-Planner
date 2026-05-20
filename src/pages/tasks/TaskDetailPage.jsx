import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import ChecklistItem from '../../components/task/ChecklistItem';
import ProgressBar from '../../components/common/ProgressBar';
import { PRIORITIES, STATUSES } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { usePageData } from '../../hooks/usePageData';
import { addChecklist, deleteChecklist, deleteTask, getTask, updateChecklist } from '../../services/taskService';
import { formatDate } from '../../utils/dateHelpers';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function TaskDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [newChecklist, setNewChecklist] = useState('');
  const { data: task, loading, error, reload } = usePageData((currentUser) => getTask(currentUser.id, id), [id]);

  const add = async (event) => {
    event.preventDefault();
    if (!newChecklist.trim()) return;
    await addChecklist(user.id, id, newChecklist.trim());
    setNewChecklist('');
    reload();
  };

  const removeTask = async () => {
    if (!confirm(`Hapus task "${task.title}"?`)) return;
    await deleteTask(user.id, id);
    showToast({ title: 'Task dihapus', message: task.title });
    navigate('/tasks/daily');
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  const status = STATUSES.find((item) => item.value === task.status) || STATUSES[0];
  const priority = PRIORITIES.find((item) => item.value === task.priority) || PRIORITIES[1];

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
      {/* Main detail */}
      <section className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-textPrimary">{task.title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-textSecondary">{task.description || 'Tidak ada deskripsi.'}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              to={`/tasks/${id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-md border border-line px-3 py-1.5 text-sm font-medium text-textSecondary hover:bg-surface2 hover:text-textPrimary transition-colors"
            >
              <Pencil size={15} /> Edit
            </Link>
            <button
              onClick={removeTask}
              className="inline-flex items-center gap-1.5 rounded-md bg-danger/10 px-3 py-1.5 text-sm font-medium text-danger hover:bg-danger/20 transition-colors"
            >
              <Trash2 size={15} /> Hapus
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <span style={{ backgroundColor: status.bg, color: status.text }} className="rounded-full px-2.5 py-1 text-xs font-medium">
            {status.label}
          </span>
          <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${priority.color}`}>{priority.label}</span>
          <span className="rounded-full bg-surface3 px-2.5 py-1 text-xs font-medium text-textSecondary">{task.task_type}</span>
          {task.category && (
            <span className="rounded-full bg-surface3 px-2.5 py-1 text-xs font-medium text-textSecondary capitalize">{task.category}</span>
          )}
        </div>

        <div className="mt-5">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="text-xs text-textSecondary">Progress task</span>
            <span className="text-xs font-medium text-primary">{task.progress}%</span>
          </div>
          <ProgressBar value={task.progress} />
        </div>

        <dl className="mt-5 grid gap-2 sm:grid-cols-2">
          <Info label="Start Date" value={formatDate(task.start_date)} />
          <Info label="Due Date" value={formatDate(task.due_date)} />
          <Info label="Target Month" value={task.target_month || '—'} />
          <Info label="Target Year" value={task.target_year || '—'} />
        </dl>

        {(task.progress_note) && (
          <div className="mt-4 rounded-lg border border-line bg-surface2 p-4">
            <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Progress Note</p>
            <p className="mt-1.5 text-sm leading-relaxed text-textPrimary">{task.progress_note}</p>
          </div>
        )}
      </section>

      {/* Checklist */}
      <aside className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
        <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Checklist</p>
        <h3 className="mt-0.5 text-base font-semibold text-textPrimary">
          {(task.task_checklists || []).filter((c) => c.is_completed).length}/{(task.task_checklists || []).length} selesai
        </h3>

        <form onSubmit={add} className="mt-4 flex gap-2">
          <input
            value={newChecklist}
            onChange={(event) => setNewChecklist(event.target.value)}
            placeholder="Tambah checklist..."
            className="min-w-0 flex-1 rounded-md border border-line bg-surface2 px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
          <button
            className="rounded-md bg-primary p-2 text-white hover:bg-primaryHover transition-colors"
            aria-label="Tambah checklist"
          >
            <Plus size={16} />
          </button>
        </form>

        <div className="mt-3 space-y-1.5">
          {(task.task_checklists || []).map((item) => (
            <ChecklistItem
              key={item.id}
              item={item}
              onToggle={(checklist) => updateChecklist(user.id, checklist.id, { is_completed: !checklist.is_completed }).then(reload)}
              onUpdate={(checklist, payload) => updateChecklist(user.id, checklist.id, payload).then(reload)}
              onDelete={(checklist) => deleteChecklist(user.id, checklist.id, task.id).then(reload)}
            />
          ))}
          {!task.task_checklists?.length && (
            <p className="rounded-lg border border-line bg-surface2 px-3 py-3 text-xs text-textSecondary">
              Belum ada checklist.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div className="rounded-lg border border-line bg-surface2 p-3">
      <dt className="text-[10px] font-medium uppercase tracking-eyebrow text-textSecondary">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-textPrimary">{value}</dd>
    </div>
  );
}
