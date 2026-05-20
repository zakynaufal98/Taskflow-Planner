import { Link } from 'react-router-dom';
import DashboardStats from '../../components/dashboard/DashboardStats';
import LevelCard from '../../components/gamification/LevelCard';
import StreakCard from '../../components/gamification/StreakCard';
import ProgressBar from '../../components/common/ProgressBar';
import TaskCard from '../../components/task/TaskCard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useWorkspace } from '../../context/WorkspaceContext';
import { fetchDashboardData, markOverdueTasks, setTaskCompleted, deleteTask } from '../../services/taskService';
import { ensureUserPoints } from '../../services/gamificationService';
import { averageProgress, getCompletionStats } from '../../utils/calculateProgress';
import { getCurrentMonth, getCurrentYear, toISODate } from '../../utils/dateHelpers';
import { usePageData } from '../../hooks/usePageData';

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { selectedWorkspaceId } = useWorkspace();
  const { data, loading, error, reload } = usePageData(async (currentUser) => {
    await ensureUserPoints(currentUser.id);
    await markOverdueTasks(currentUser.id, { workspaceId: selectedWorkspaceId });
    return fetchDashboardData(currentUser.id, { workspaceId: selectedWorkspaceId });
  }, [selectedWorkspaceId]);

  const complete = async (task, done) => {
    const result = await setTaskCompleted(user.id, task, done);
    result.unlocked.forEach((item) =>
      showToast({ type: 'achievement', title: 'Achievement Unlocked!', message: `${item.name} - ${item.points_reward} poin` })
    );
    reload();
  };

  const remove = async (task) => {
    await deleteTask(user.id, task.id);
    showToast({ title: 'Task dihapus', message: task.title });
    reload();
  };

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  const tasks = Array.isArray(data?.tasks) ? data.tasks : [];
  const today = toISODate();
  const month = getCurrentMonth();
  const year = getCurrentYear();
  const todayTasks = tasks.filter((t) => t.start_date === today || t.due_date === today);
  const monthTasks = tasks.filter((t) => t.target_month === month || (t.due_date && new Date(t.due_date).getMonth() + 1 === month));
  const yearTasks = tasks.filter((t) => t.target_year === year || (t.due_date && new Date(t.due_date).getFullYear() === year));
  const stats = getCompletionStats(tasks);
  const nextTasks = tasks.filter((t) => t.status !== 'completed').slice(0, 5);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  return (
    <div className="space-y-5">
      <DashboardStats stats={stats} points={data?.points} />

      <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
        {/* Progress summary */}
        <section className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
          <SectionHeader eyebrow="Overview" title="Ringkasan Progress" />

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <ProgressBar label="Hari ini" value={averageProgress(todayTasks)} />
            <ProgressBar label="Bulan ini" value={averageProgress(monthTasks)} color="bg-success" />
            <ProgressBar label="Tahunan" value={averageProgress(yearTasks)} color="bg-gold" />
          </div>

          {/* Monthly chart */}
          <div className="mt-5 rounded-xl border border-line bg-surface2 p-4">
            <p className="mb-3 text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">
              Progress per bulan
            </p>
            <div className="flex h-28 items-end gap-1.5">
              {Array.from({ length: 12 }).map((_, i) => {
                const prog = averageProgress(
                  tasks.filter((t) => t.target_month === i + 1 || (t.due_date && new Date(t.due_date).getMonth() === i))
                );
                const isCurrentMonth = i + 1 === month;
                return (
                  <div key={i} className="group relative flex flex-1 flex-col items-center justify-end gap-1">
                    <div className="relative w-full overflow-hidden rounded-t-sm bg-primary/10">
                      <div
                        className={`w-full rounded-t-sm transition-all duration-500 ${isCurrentMonth ? 'bg-primary' : 'bg-primary/40'}`}
                        style={{ height: `${Math.max(prog, 3)}%`, minHeight: '6px', maxHeight: '100px' }}
                      />
                    </div>
                    <span className="text-[9px] text-textTertiary">{months[i]}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Gamification */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <LevelCard points={data?.points} />
          <StreakCard points={data?.points} />
        </div>
      </div>

      {/* Upcoming tasks */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <SectionHeader eyebrow="Antrian" title="Deadline Terdekat" />
          <Link to="/tasks/daily" className="text-xs font-medium text-primary hover:text-primaryHover">
            Lihat semua {'->'}
          </Link>
        </div>
        <div className="space-y-2">
          {nextTasks.map((task) => (
            <TaskCard key={task.id} task={task} onToggleComplete={complete} onDelete={remove} />
          ))}
          {!nextTasks.length && (
            <div className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
              <p className="text-sm text-textSecondary">Semua task sudah selesai.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ eyebrow, title }) {
  return (
    <div>
      {eyebrow && (
        <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">{eyebrow}</p>
      )}
      <h2 className="mt-0.5 text-base font-semibold text-textPrimary">{title}</h2>
    </div>
  );
}

export function PageLoader() {
  return (
    <div className="rounded-xl border border-line bg-cardBg p-6 card-top-highlight">
      <div className="flex items-center gap-3">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-primary" />
        <span className="text-sm text-textSecondary">Memuat data...</span>
      </div>
    </div>
  );
}

export function ErrorText({ error }) {
  return (
    <div className="rounded-xl border border-danger/30 bg-danger/10 p-5 text-sm text-red-300">
      {error}
    </div>
  );
}
