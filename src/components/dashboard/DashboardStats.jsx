import { AlertCircle, BarChart3, CheckCircle, Clock, Flame, Star, Target, Trophy } from 'lucide-react';
import { getLevelInfo } from '../../utils/calculateLevel';
import ProgressBar from '../common/ProgressBar';

export default function DashboardStats({ stats, points }) {
  const levelInfo = getLevelInfo(points?.total_points || 0);
  const cards = [
    { label: 'Total Task', value: stats.total, icon: Target, iconBg: 'bg-primary/10', iconColor: 'text-primary' },
    { label: 'Selesai', value: stats.completed, icon: CheckCircle, iconBg: 'bg-success/10', iconColor: 'text-success' },
    { label: 'Berjalan', value: stats.inProgress, icon: Clock, iconBg: 'bg-primary/10', iconColor: 'text-primaryHover' },
    { label: 'Terlambat', value: stats.overdue, icon: AlertCircle, iconBg: 'bg-danger/10', iconColor: 'text-danger' },
    { label: 'Total Poin', value: (points?.total_points || 0).toLocaleString(), icon: Star, iconBg: 'bg-warning/10', iconColor: 'text-amber-300' },
    { label: 'Level', value: levelInfo.current.level, icon: Trophy, iconBg: 'bg-gold/15', iconColor: 'text-gold', hasProgress: true },
    { label: 'Streak', value: `${points?.current_daily_streak || 0}d`, icon: Flame, iconBg: 'bg-warning/10', iconColor: 'text-amber-300' },
    { label: 'Progress', value: `${stats.progress}%`, icon: BarChart3, iconBg: 'bg-primary/10', iconColor: 'text-primary' }
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="relative overflow-hidden rounded-xl border border-line bg-cardBg p-4 card-top-highlight transition-colors hover:border-lineStrong"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">{card.label}</p>
                <p className="mt-2 text-2xl font-semibold text-textPrimary">{card.value}</p>
              </div>
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconBg} ${card.iconColor}`}>
                <Icon size={17} />
              </div>
            </div>
            {card.hasProgress && (
              <div className="mt-3">
                <ProgressBar value={levelInfo.progressToNext} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
