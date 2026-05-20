import { useState } from 'react';
import AnnualPlanner from '../../components/planner/AnnualPlanner';
import { useTaskModal } from '../../context/TaskModalContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { usePageData } from '../../hooks/usePageData';
import { fetchTasks } from '../../services/taskService';
import { getCurrentYear } from '../../utils/dateHelpers';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function AnnualPlannerPage() {
  const { openTaskModal } = useTaskModal();
  const { selectedWorkspaceId } = useWorkspace();
  const [year, setYear] = useState(getCurrentYear());
  const { data, loading, error } = usePageData((user) => fetchTasks(user.id, { year, workspaceId: selectedWorkspaceId }), [year, selectedWorkspaceId]);
  const tasks = Array.isArray(data) ? data : [];

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  return (
    <div className="space-y-5">
      <section className="flex flex-col gap-3 rounded-xl border border-line bg-cardBg p-5  sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-textPrimary">Annual Planner {year}</h2>
          <p className="mt-1 text-sm text-textSecondary">Pantau semua target tahunan dalam card bulanan.</p>
        </div>
        <input type="number" value={year} onChange={(event) => setYear(Number(event.target.value))} className="rounded-xl border border-line px-3 py-2 text-sm outline-none focus:border-primary" />
      </section>
      <AnnualPlanner tasks={tasks} year={year} onAddTask={(monthNumber) => openTaskModal({ task_type: 'monthly', target_month: monthNumber, target_year: year, workspace_id: selectedWorkspaceId })} />
    </div>
  );
}
