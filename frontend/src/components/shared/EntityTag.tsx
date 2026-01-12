import { Link } from 'react-router-dom';
import { cn, getEntityTypeColor } from '../../utils/utils';
import type { EntityType } from '../../api/types';

interface EntityTagProps {
  id?: number;
  name: string;
  type: EntityType;
  linkable?: boolean;
  className?: string;
}

export function EntityTag({
  id,
  name,
  type,
  linkable = true,
  className,
}: EntityTagProps) {
  const colorClass = getEntityTypeColor(type);

  const tag = (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        colorClass,
        linkable && id && 'hover:opacity-80 cursor-pointer',
        className
      )}
    >
      {name}
    </span>
  );

  if (linkable && id) {
    return <Link to={`/entity/${id}`}>{tag}</Link>;
  }

  return tag;
}
