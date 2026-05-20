import { Plus } from 'lucide-react';
import { getCompletionStats } from '../../utils/calculateProgress';
import ProgressBar from '../common/ProgressBar';
import TaskCard from '../task/TaskCard';

export default function MonthlyPlanner({ monthName, tasks, onToggleComplete, onDelete, onAddTask }) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];
  const stats = getCompletionStats(safeTasks);

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-cardBg p-5 ">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-textPrimary">{monthName}</h2>
            <p className="mt-1 text-sm text-textSecondary">Total Task: {stats.total} | Selesai: {stats.completed} | Berjalan: {stats.inProgress} | Terlambat: {stats.overdue}</p>
          </div>
          <button onClick={onAddTask} className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primaryHover">
            <Plus size={18} />
            Tambah Task
          </button>
        </div>
        <div className="mt-5">
          <ProgressBar value={stats.progress} label="Progress bulan" />
        </div>
      </section>
      <div className="space-y-3">
        {safeTasks.map((task) => (
          <TaskCard key={task.id} task={task} onToggleComplete={onToggleComplete} onDelete={onDelete} />
        ))}
      </div>
    </div>
  );
}
