import LevelCard from '../../components/gamification/LevelCard';
import ProgressBar from '../../components/common/ProgressBar';
import { usePageData } from '../../hooks/usePageData';
import { useWorkspace } from '../../context/WorkspaceContext';
import { fetchTasks } from '../../services/taskService';
import { getUserPoints, getAchievements } from '../../services/gamificationService';
import { MONTHS } from '../../data/constants';
import { averageProgress, getCompletionStats } from '../../utils/calculateProgress';
import { getCurrentMonth, getCurrentYear, getWeekRange, toISODate } from '../../utils/dateHelpers';
import { ErrorText, PageLoader } from './DashboardPage';

export default function ProgressReportPage() {
  const { selectedWorkspaceId } = useWorkspace();
  const { data, loading, error } = usePageData(async (user) => {
    const [tasks, points, achievements] = await Promise.all([
      fetchTasks(user.id, { workspaceId: selectedWorkspaceId }),
      getUserPoints(user.id),
      getAchievements(user.id)
    ]);
    return { tasks, points, achievements };
  }, [selectedWorkspaceId]);

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  const tasks = Array.isArray(data?.tasks) ? data.tasks : [];
  const today = toISODate();
  const week = getWeekRange();
  const month = getCurrentMonth();
  const year = getCurrentYear();
  const daily = tasks.filter((t) => t.start_date === today || t.due_date === today);
  const weekly = tasks.filter((t) => t.due_date >= week.start && t.due_date <= week.end);
  const monthly = tasks.filter((t) => t.target_month === month || (t.due_date && new Date(t.due_date).getMonth() + 1 === month));
  const yearly = tasks.filter((t) => t.target_year === year || (t.due_date && new Date(t.due_date).getFullYear() === year));
  const stats = getCompletionStats(tasks);
  const achievements = Array.isArray(data?.achievements) ? data.achievements : [];
  const unlocked = achievements.filter((a) => a.userAchievement?.is_unlocked).length;

  const summaryCards = [
    { label: 'Task Selesai', value: stats.completed },
    { label: 'Task Terlambat', value: stats.overdue },
    { label: 'Achievement', value: unlocked },
    { label: 'Total Poin', value: (data?.points?.total_points || 0).toLocaleString() }
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        {/* Progress overview */}
        <section className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
          <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Overview</p>
          <h2 className="mt-0.5 text-base font-semibold text-textPrimary">Laporan Produktivitas</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <ProgressBar value={averageProgress(daily)} label="Progress harian" />
            <ProgressBar value={averageProgress(weekly)} label="Progress mingguan" color="bg-success" />
            <ProgressBar value={averageProgress(monthly)} label="Progress bulanan" color="bg-warning" />
            <ProgressBar value={averageProgress(yearly)} label="Progress tahunan" color="bg-gold" />
          </div>
        </section>
        <LevelCard points={data?.points} />
      </div>

      {/* Summary stats */}
      <div className="grid gap-3 sm:grid-cols-4">
        {summaryCards.map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-line bg-cardBg p-4 card-top-highlight">
            <p className="text-2xl font-semibold text-textPrimary">{value}</p>
            <p className="mt-1 text-xs font-medium text-textSecondary">{label}</p>
          </div>
        ))}
      </div>

      {/* Monthly breakdown */}
      <section className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
        <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Breakdown</p>
        <h2 className="mt-0.5 mb-5 text-base font-semibold text-textPrimary">Progress per Bulan</h2>
        <div className="space-y-3">
          {MONTHS.map((name, index) => {
            const monthTasks = tasks.filter(
              (t) => t.target_month === index + 1 || (t.due_date && new Date(t.due_date).getMonth() === index)
            );
            const monthStats = getCompletionStats(monthTasks);
            const isCurrentMonth = index + 1 === month;
            return (
              <div key={name} className={`grid items-center gap-3 sm:grid-cols-[110px_1fr_90px] ${isCurrentMonth ? 'opacity-100' : 'opacity-70'}`}>
                <span className={`text-sm font-medium ${isCurrentMonth ? 'text-primary' : 'text-textSecondary'}`}>{name}</span>
                <ProgressBar value={monthStats.progress} color={isCurrentMonth ? 'bg-primary' : 'bg-primary/50'} />
                <span className="text-xs text-textTertiary text-right">{monthStats.completed}/{monthStats.total}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
