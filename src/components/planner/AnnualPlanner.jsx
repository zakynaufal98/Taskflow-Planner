import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { MONTHS } from '../../data/constants';
import { getCompletionStats } from '../../utils/calculateProgress';
import ProgressBar from '../common/ProgressBar';

export default function AnnualPlanner({ tasks, year, onAddTask }) {
  const safeTasks = Array.isArray(tasks) ? tasks : [];

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {MONTHS.map((month, index) => {
        const monthNumber = index + 1;
        const monthTasks = safeTasks.filter((task) => {
          const due = task.due_date ? new Date(task.due_date) : null;
          return (task.target_month === monthNumber && task.target_year === Number(year)) || (due && due.getMonth() + 1 === monthNumber && due.getFullYear() === Number(year));
        });
        const stats = getCompletionStats(monthTasks);

        return (
          <article key={month} className="rounded-xl border border-line bg-cardBg p-5 ">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-textPrimary">{month}</h3>
                <p className="mt-1 text-sm text-textSecondary">{stats.total} task, {stats.completed} selesai</p>
              </div>
              <button onClick={() => onAddTask(monthNumber)} className="rounded-xl bg-primary/10 p-2 text-primary hover:bg-primary/15" aria-label="Tambah task">
                <Plus size={18} />
              </button>
            </div>
            <div className="mt-4">
              <ProgressBar value={stats.progress} label="Progress" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <MiniStat label="Berjalan" value={stats.inProgress} />
              <MiniStat label="Tertunda" value={stats.paused} />
              <MiniStat label="Terlambat" value={stats.overdue} />
            </div>
            <div className="mt-4 space-y-2">
              {monthTasks.slice(0, 3).map((task) => (
                <Link key={task.id} to={`/tasks/${task.id}`} className="block truncate rounded-xl bg-surface2 px-3 py-2 text-sm font-medium text-textMuted hover:bg-primary/10 hover:text-primary">
                  {task.title}
                </Link>
              ))}
              {!monthTasks.length && <p className="rounded-xl bg-surface2 px-3 py-2 text-sm text-textSecondary">Belum ada task.</p>}
            </div>
            <Link to={`/planner/monthly?month=${monthNumber}&year=${year}`} className="mt-4 inline-flex w-full items-center justify-center rounded-xl border border-line px-3 py-2 text-sm font-semibold text-textMuted hover:bg-surface2">
              Lihat detail
            </Link>
          </article>
        );
      })}
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl bg-surface2 p-2">
      <p className="font-bold text-textPrimary">{value}</p>
      <p className="text-[11px] text-textSecondary">{label}</p>
    </div>
  );
}
