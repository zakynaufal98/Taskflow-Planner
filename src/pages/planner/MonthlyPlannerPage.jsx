import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import EmptyState from '../../components/common/EmptyState';
import MonthlyPlanner from '../../components/planner/MonthlyPlanner';
import { MONTHS } from '../../data/constants';
import { useAuth } from '../../context/AuthContext';
import { useTaskModal } from '../../context/TaskModalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { usePageData } from '../../hooks/usePageData';
import { deleteTask, fetchTasks, setTaskCompleted } from '../../services/taskService';
import { getCurrentMonth, getCurrentYear, getMonthName } from '../../utils/dateHelpers';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function MonthlyPlannerPage() {
  const { user } = useAuth();
  const { openTaskModal } = useTaskModal();
  const { showToast } = useToast();
  const { selectedWorkspaceId } = useWorkspace();
  const [params] = useSearchParams();
  const [month, setMonth] = useState(Number(params.get('month')) || getCurrentMonth());
  const [year, setYear] = useState(Number(params.get('year')) || getCurrentYear());
  const { data, loading, error, reload } = usePageData(
    (currentUser) => fetchTasks(currentUser.id, { month, year, workspaceId: selectedWorkspaceId }),
    [month, year, selectedWorkspaceId]
  );
  const tasks = Array.isArray(data) ? data : [];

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
      <div className="flex flex-col gap-3 sm:flex-row">
        <select value={month} onChange={(event) => setMonth(Number(event.target.value))} className="rounded-xl border border-line bg-cardBg px-3 py-2.5 text-sm outline-none focus:border-primary">
          {MONTHS.map((item, index) => <option key={item} value={index + 1}>{item}</option>)}
        </select>
        <input type="number" value={year} onChange={(event) => setYear(Number(event.target.value))} className="rounded-xl border border-line bg-cardBg px-3 py-2.5 text-sm outline-none focus:border-primary" />
      </div>
      {tasks.length ? (
        <MonthlyPlanner monthName={`${getMonthName(month)} ${year}`} tasks={tasks} onToggleComplete={complete} onDelete={remove} onAddTask={() => openTaskModal({ task_type: 'monthly', target_month: month, target_year: year, workspace_id: selectedWorkspaceId })} />
      ) : (
        <EmptyState title={`Belum ada task untuk ${getMonthName(month)} ${year}.`} actionTo={`/tasks/add?month=${month}&year=${year}&type=monthly`} onAction={() => openTaskModal({ task_type: 'monthly', target_month: month, target_year: year, workspace_id: selectedWorkspaceId })} />
      )}
    </div>
  );
}
