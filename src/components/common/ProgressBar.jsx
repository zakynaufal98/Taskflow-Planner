export default function ProgressBar({ value = 0, label, color = 'bg-primary' }) {
  const safeValue = Math.min(Math.max(Number(value) || 0, 0), 100);

  return (
    <div className="w-full">
      {label && (
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-medium text-textSecondary">{label}</span>
          <span className="text-xs text-textTertiary">{safeValue}%</span>
        </div>
      )}
      <div className="h-1.5 overflow-hidden rounded-full bg-surface3">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${safeValue}%` }}
        />
      </div>
    </div>
  );
}
