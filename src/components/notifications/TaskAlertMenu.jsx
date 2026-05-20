import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bell, CalendarClock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { fetchTasks } from '../../services/taskService';
import { formatDate, toISODate } from '../../utils/dateHelpers';

function getAlertType(task, today) {
  if (task.status === 'completed' || !task.due_date) return null;
  if (task.due_date < today) return 'overdue';
  if (task.due_date === today) return 'today';

  const due = new Date(task.due_date);
  const now = new Date(today);
  const diffDays = Math.ceil((due.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0)) / 86400000);
  return diffDays <= 3 ? 'soon' : null;
}

export default function TaskAlertMenu() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { selectedWorkspaceId } = useWorkspace();
  const [tasks, setTasks] = useState([]);
  const [open, setOpen] = useState(false);
  const today = toISODate();

  useEffect(() => {
    if (!user) return undefined;

    const load = async () => {
      try {
        setTasks(await fetchTasks(user.id, { workspaceId: selectedWorkspaceId }));
      } catch {
        setTasks([]);
      }
    };

    load();
    window.addEventListener('taskflow:tasks-changed', load);
    return () => window.removeEventListener('taskflow:tasks-changed', load);
  }, [selectedWorkspaceId, user]);

  const alerts = useMemo(() => {
    return tasks
      .map((task) => ({ task, type: getAlertType(task, today) }))
      .filter((item) => item.type)
      .sort((a, b) => (a.task.due_date || '').localeCompare(b.task.due_date || ''));
  }, [tasks, today]);

  const counts = useMemo(() => ({
    overdue: alerts.filter((item) => item.type === 'overdue').length,
    today: alerts.filter((item) => item.type === 'today').length,
    soon: alerts.filter((item) => item.type === 'soon').length
  }), [alerts]);

  useEffect(() => {
    if (!user || !alerts.length) return;
    const key = `taskflow-alert-${user.id}-${selectedWorkspaceId}-${today}`;
    if (localStorage.getItem(key)) return;

    const parts = [];
    if (counts.overdue) parts.push(`${counts.overdue} terlambat`);
    if (counts.today) parts.push(`${counts.today} deadline hari ini`);
    if (counts.soon) parts.push(`${counts.soon} mendekati deadline`);

    showToast({ type: 'warning', title: 'Peringatan deadline', message: parts.join(', '), duration: 7000 });
    localStorage.setItem(key, 'shown');
  }, [alerts.length, counts.overdue, counts.soon, counts.today, selectedWorkspaceId, showToast, today, user]);

  return (
    <div className="relative">
      <button onClick={() => setOpen((current) => !current)} className="relative rounded-xl border border-line bg-cardBg p-2 text-textMuted hover:bg-surface2 hover:text-textPrimary" aria-label="Notifikasi deadline">
        <Bell size={18} />
        {alerts.length > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">{Math.min(alerts.length, 9)}</span>}
      </button>
      {open && (
        <div className="absolute right-0 top-12 z-40 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-xl border border-line bg-cardBg shadow-soft">
          <div className="border-b border-line px-4 py-3">
            <p className="font-semibold text-textPrimary">Peringatan Task</p>
            <p className="mt-1 text-xs text-textSecondary">{counts.overdue} terlambat, {counts.today} hari ini, {counts.soon} segera</p>
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {alerts.length ? alerts.slice(0, 6).map(({ task, type }) => (
              <Link key={task.id} to={`/tasks/${task.id}`} onClick={() => setOpen(false)} className="flex gap-3 rounded-xl px-3 py-2.5 hover:bg-surface2">
                <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${type === 'overdue' ? 'bg-danger/10 text-red-200' : type === 'today' ? 'bg-warning/15 text-amber-200' : 'bg-primary/15 text-primaryHover'}`}>
                  {type === 'soon' ? <CalendarClock size={18} /> : <AlertTriangle size={18} />}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-textPrimary">{task.title}</p>
                  <p className="mt-0.5 text-xs text-textSecondary">Deadline {formatDate(task.due_date)}</p>
                </div>
              </Link>
            )) : (
              <p className="px-3 py-5 text-sm text-textSecondary">Tidak ada peringatan deadline.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
