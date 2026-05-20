import { Flame } from 'lucide-react';

export default function StreakCard({ points }) {
  const streaks = [
    { label: 'Daily', value: points?.current_daily_streak || 0, sub: 'hari berturut' },
    { label: 'Terpanjang', value: points?.longest_daily_streak || 0, sub: 'rekor terbaik' },
    { label: 'Weekly', value: points?.current_weekly_streak || 0, sub: 'minggu berturut' },
    { label: 'Monthly', value: points?.current_monthly_streak || 0, sub: 'bulan berturut' }
  ];

  return (
    <div className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/10">
          <Flame size={18} className="text-amber-300" />
        </div>
        <div>
          <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">Konsistensi</p>
          <h3 className="mt-0.5 text-base font-semibold text-textPrimary">Streak Tracker</h3>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {streaks.map(({ label, value, sub }) => (
          <div key={label} className="rounded-lg border border-line bg-surface2 p-3">
            <p className="text-xl font-semibold text-textPrimary">{value}</p>
            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-eyebrow text-textSecondary">{label}</p>
            <p className="mt-0.5 text-[11px] text-textTertiary">{sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
