import { ExternalLink } from 'lucide-react';
import { getDomainFromUrl } from '../../utils/utils';

interface SourceLinkProps {
  url: string | null;
  showDomain?: boolean;
}

export function SourceLink({ url, showDomain = true }: SourceLinkProps) {
  if (!url) return <span className="text-gray-400">-</span>;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm"
    >
      {showDomain ? getDomainFromUrl(url) : 'Source'}
      <ExternalLink className="ml-1 h-3 w-3" />
    </a>
  );
}
