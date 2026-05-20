import { useMemo, useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import ProgressBar from '../../components/common/ProgressBar';
import TaskCard from '../../components/task/TaskCard';
import { useAuth } from '../../context/AuthContext';
import { useTaskModal } from '../../context/TaskModalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { usePageData } from '../../hooks/usePageData';
import { deleteTask, fetchTasks, setTaskCompleted } from '../../services/taskService';
import { getCompletionStats } from '../../utils/calculateProgress';
import { getWeekRange, groupTasksByDay, toISODate } from '../../utils/dateHelpers';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function WeeklyTaskPage() {
  const { user } = useAuth();
  const { openTaskModal } = useTaskModal();
  const { showToast } = useToast();
  const { selectedWorkspaceId } = useWorkspace();
  const [selectedDate, setSelectedDate] = useState(toISODate());
  const range = useMemo(() => getWeekRange(new Date(selectedDate)), [selectedDate]);
  const { data, loading, error, reload } = usePageData(
    (currentUser) => fetchTasks(currentUser.id, { weekStart: range.start, weekEnd: range.end, workspaceId: selectedWorkspaceId }),
    [range.start, range.end, selectedWorkspaceId]
  );
  const tasks = Array.isArray(data) ? data : [];
  const grouped = groupTasksByDay(tasks);
  const stats = getCompletionStats(tasks);
  const days = Array.from({ length: 7 }).map((_, index) => {
    const date = new Date(range.start);
    date.setDate(date.getDate() + index);
    return toISODate(date);
  });

  const complete = async (task, done) => {
    const result = await setTaskCompleted(user.id, task, done);
    result.unlocked.forEach((item) => showToast({ type: 'achievement', title: 'Achievement Unlocked!', message: `${item.name} - ${item.points_reward} poin` }));
    reload();
  };

  const remove = async (task) => {
    if (!confirm(`Hapus task "${task.title}"?`)) return;
    await deleteTask(user.id, task.id);
    reload();
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-cardBg p-5 ">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-textPrimary">Minggu Berjalan</h2>
            <p className="mt-1 text-sm text-textSecondary">{range.start} sampai {range.end}</p>
          </div>
          <input type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-primary" />
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-4">
          <ProgressBar value={stats.progress} label="Progress mingguan" />
          <Mini label="Selesai" value={stats.completed} />
          <Mini label="Belum selesai" value={stats.total - stats.completed} />
          <Mini label="Terlambat" value={stats.overdue} />
        </div>
      </section>
      {tasks.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {days.map((day) => (
            <section key={day} className="rounded-xl border border-line bg-cardBg p-4 ">
              <h3 className="mb-3 font-bold text-textPrimary">{new Date(day).toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'short' })}</h3>
              <div className="space-y-3">
                {(grouped[day] || []).map((task) => <TaskCard key={task.id} task={task} onToggleComplete={complete} onDelete={remove} />)}
                {!grouped[day]?.length && <p className="rounded-xl bg-surface2 px-3 py-3 text-sm text-textSecondary">Tidak ada task.</p>}
              </div>
            </section>
          ))}
        </div>
      ) : (
        <EmptyState title="Belum ada task minggu ini." onAction={() => openTaskModal({ task_type: 'weekly', start_date: range.start, due_date: selectedDate, workspace_id: selectedWorkspaceId })} />
      )}
    </div>
  );
}

function Mini({ label, value }) {
  return (
    <div className="rounded-xl bg-surface2 p-3">
      <p className="text-xl font-bold text-textPrimary">{value}</p>
      <p className="text-sm text-textSecondary">{label}</p>
    </div>
  );
}
