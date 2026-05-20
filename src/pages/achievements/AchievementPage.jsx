import AchievementCard from '../../components/gamification/AchievementCard';
import LevelCard from '../../components/gamification/LevelCard';
import StreakCard from '../../components/gamification/StreakCard';
import { usePageData } from '../../hooks/usePageData';
import { evaluateAchievements, getAchievements, getUserPoints } from '../../services/gamificationService';
import { ErrorText, PageLoader } from '../dashboard/DashboardPage';

export default function AchievementPage() {
  const { data, loading, error } = usePageData(async (user) => {
    await evaluateAchievements(user.id);
    const [points, achievements] = await Promise.all([getUserPoints(user.id), getAchievements(user.id)]);
    return { points, achievements };
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <ErrorText error={error} />;

  const achievements = Array.isArray(data?.achievements) ? data.achievements : [];
  const unlocked = achievements.filter((item) => item.userAchievement?.is_unlocked);

  return (
    <div className="space-y-5">
      <div className="grid gap-4 xl:grid-cols-2">
        <LevelCard points={data?.points} />
        <StreakCard points={data?.points} />
      </div>

      {/* Summary bar */}
      <div className="flex items-center justify-between rounded-xl border border-line bg-cardBg px-5 py-3.5 card-top-highlight">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Progress Badge</p>
          <p className="mt-0.5 text-base font-semibold text-textPrimary">
            {unlocked.length} <span className="text-textSecondary">/ {achievements.length} terbuka</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-textSecondary">Poin dari achievement</p>
          <p className="mt-0.5 text-base font-semibold text-gold">
            +{unlocked.reduce((sum, a) => sum + (a.points_reward || 0), 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Achievement grid */}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {achievements.map((achievement) => (
          <AchievementCard key={achievement.id} achievement={achievement} />
        ))}
      </div>

      {/* Recent history */}
      {unlocked.length > 0 && (
        <section className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
          <p className="mb-3 text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Riwayat Terbaru</p>
          <div className="space-y-1.5">
            {unlocked.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-line bg-surface2 px-3 py-2.5"
              >
                <span className="text-sm font-medium text-textPrimary">{item.name}</span>
                <span className="text-xs text-textTertiary">
                  {item.userAchievement?.unlocked_at
                    ? new Date(item.userAchievement.unlocked_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
                    : '—'}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
