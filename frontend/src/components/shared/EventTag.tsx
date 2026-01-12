import { cn, getPredicateColor } from '../../utils/utils';

interface EventTagProps {
  predicate: string;
  className?: string;
}

export function EventTag({ predicate, className }: EventTagProps) {
  const colorClass = getPredicateColor(predicate);

  // Format predicate for display
  const displayName = predicate
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        colorClass,
        className
      )}
    >
      {displayName}
    </span>
  );
}
