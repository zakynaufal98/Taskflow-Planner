import { Trophy } from 'lucide-react';
import { getLevelInfo } from '../../utils/calculateLevel';
import ProgressBar from '../common/ProgressBar';

export default function LevelCard({ points }) {
  const info = getLevelInfo(points?.total_points || 0);
  const total = points?.total_points || 0;

  return (
    <div className="rounded-xl border border-line bg-cardBg p-5 card-top-highlight">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15">
            <Trophy size={18} className="text-gold" />
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-eyebrow text-textSecondary">
              Level {info.current.level}
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-textPrimary">
              {info.current.name}
            </h3>
          </div>
        </div>
        <span className="text-xs text-textTertiary">{total.toLocaleString()} poin</span>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs text-textSecondary">
            {info.next ? `Menuju ${info.next.name}` : 'Level Maksimum'}
          </span>
          <span className="text-xs font-medium text-gold">{Math.round(info.progressToNext)}%</span>
        </div>
        <ProgressBar value={info.progressToNext} color="bg-gold" />
        {info.next && (
          <p className="mt-1.5 text-[11px] text-textTertiary">Butuh {info.remainingPoints} poin lagi</p>
        )}
      </div>
    </div>
  );
}
