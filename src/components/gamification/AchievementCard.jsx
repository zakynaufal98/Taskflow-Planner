import { achievementIcons } from '../../data/constants';
import ProgressBar from '../common/ProgressBar';

export default function AchievementCard({ achievement }) {
  const userAchievement = achievement.userAchievement;
  const unlocked = userAchievement?.is_unlocked;
  const progress = userAchievement?.progress || 0;
  const required = achievement.required_value || 1;
  const Icon = achievementIcons[achievement.icon] || achievementIcons.trophy;
  const pct = Math.round((progress / required) * 100);

  return (
    <div
      className={`rounded-xl border bg-cardBg p-5 card-top-highlight transition-colors ${
        unlocked
          ? 'border-gold/20 hover:border-gold/40'
          : 'border-line opacity-50 grayscale hover:border-lineStrong'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
            unlocked ? 'bg-gold/15 text-gold' : 'bg-surface3 text-textSecondary'
          }`}
        >
          <Icon size={20} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-textPrimary">{achievement.name}</h3>
            <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
              +{achievement.points_reward}
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-textSecondary">{achievement.description}</p>
          <div className="mt-3">
            <ProgressBar value={pct} color={unlocked ? 'bg-gold' : 'bg-primary'} />
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[11px] text-textTertiary">
                {progress}/{required}
              </span>
              {unlocked && userAchievement?.unlocked_at && (
                <span className="text-[11px] text-gold">
                  {new Date(userAchievement.unlocked_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
