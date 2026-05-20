import { useState } from 'react';
import EmptyState from '../../components/common/EmptyState';
import SearchBar from '../../components/common/SearchBar';
import TaskCard from '../../components/task/TaskCard';
import TaskFilter from '../../components/task/TaskFilter';
import { useAuth } from '../../context/AuthContext';
import { useTaskModal } from '../../context/TaskModalContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { usePageData } from '../../hooks/usePageData';
import { deleteTask, fetchTasks, setTaskCompleted } from '../../services/taskService';
import { toISODate } from '../../utils/dateHelpers';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function DailyTaskPage() {
  const { user } = useAuth();
  const { openTaskModal } = useTaskModal();
  const { showToast } = useToast();
  const { selectedWorkspaceId } = useWorkspace();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const today = toISODate();
  const { data, loading, error, reload } = usePageData(
    (currentUser) => fetchTasks(currentUser.id, { date: today, search, workspaceId: selectedWorkspaceId, ...filters }),
    [today, search, selectedWorkspaceId, filters.status, filters.priority, filters.category, filters.assignee]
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
    showToast({ title: 'Task dihapus', message: task.title });
    reload();
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 lg:grid-cols-[1fr_520px]">
        <SearchBar value={search} onChange={setSearch} />
        <TaskFilter filters={filters} onChange={setFilters} />
      </div>
      {tasks.length ? (
        <div className="space-y-3">
          {tasks.map((task) => <TaskCard key={task.id} task={task} onToggleComplete={complete} onDelete={remove} />)}
        </div>
      ) : (
        <EmptyState onAction={() => openTaskModal({ task_type: 'daily', start_date: today, due_date: today, workspace_id: selectedWorkspaceId })} />
      )}
    </div>
  );
}
