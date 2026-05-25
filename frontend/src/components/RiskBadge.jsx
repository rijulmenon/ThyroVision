import clsx from 'clsx'

const RISK_CONFIG = {
  Normal: { emoji: '🟢', className: 'badge-normal' },
  Mild: { emoji: '🟡', className: 'badge-mild' },
  Moderate: { emoji: '🟠', className: 'badge-moderate' },
  Severe: { emoji: '🔴', className: 'badge-severe' },
  Urgent: { emoji: '⛔', className: 'badge-urgent' },
}

export default function RiskBadge({ level, size = 'md' }) {
  const config = RISK_CONFIG[level] || RISK_CONFIG['Normal']
  return (
    <span
      className={clsx(
        config.className,
        size === 'lg' && 'text-base px-4 py-1.5',
        size === 'sm' && 'text-xs px-2 py-0.5'
      )}
    >
      {config.emoji} {level}
    </span>
  )
}
