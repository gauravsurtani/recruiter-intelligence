import { cn, formatConfidence, getConfidenceColor } from '../../utils/utils';

interface ConfidenceBadgeProps {
  confidence: number;
  className?: string;
}

export function ConfidenceBadge({ confidence, className }: ConfidenceBadgeProps) {
  const colorClass = getConfidenceColor(confidence);

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium',
        colorClass,
        className
      )}
    >
      {formatConfidence(confidence)}
    </span>
  );
}
