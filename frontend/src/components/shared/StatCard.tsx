import { cn } from '../../utils/utils';

interface StatCardProps {
  label: string;
  value: number | string;
  subValue?: string;
  colorClass?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  subValue,
  colorClass,
  className,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-lg shadow-sm border border-gray-200 p-6',
        className
      )}
    >
      <div
        className={cn(
          'text-3xl font-bold text-gray-900',
          colorClass
        )}
      >
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
      {subValue && (
        <div className="text-xs text-gray-400 mt-1">{subValue}</div>
      )}
    </div>
  );
}
