import { useSearchParams, Link } from 'react-router-dom';
import { useRelationships } from '../hooks/useApi';
import { EntityTag } from '../components/shared/EntityTag';
import { EventTag } from '../components/shared/EventTag';
import { ConfidenceBadge } from '../components/shared/ConfidenceBadge';
import { SourceLink } from '../components/shared/SourceLink';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { formatDate } from '../utils/utils';
import type { Predicate } from '../api/types';

const PREDICATE_LABELS: Record<string, string> = {
  ACQUIRED: 'Acquisitions',
  FUNDED_BY: 'Funding Events',
  HIRED_BY: 'Hires',
  DEPARTED_FROM: 'Departures',
  LAID_OFF: 'Layoffs',
};

export default function TimelinePage() {
  const [searchParams] = useSearchParams();
  const predicateParam = searchParams.get('predicate') as Predicate | null;

  const { data, isLoading, error, refetch } = useRelationships({
    limit: 100,
    days: 90,
    predicate: predicateParam || undefined,
  });

  if (isLoading) {
    const loadingTitle = predicateParam
      ? PREDICATE_LABELS[predicateParam] || predicateParam
      : 'Timeline';
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{loadingTitle}</h1>
        <LoadingState rows={10} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load timeline"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  // Group by date
  const groupedByDate = data?.data.reduce((acc, rel) => {
    const dateKey = rel.event_date || 'Unknown';
    if (!acc[dateKey]) acc[dateKey] = [];
    acc[dateKey].push(rel);
    return acc;
  }, {} as Record<string, typeof data.data>);

  const sortedDates = Object.keys(groupedByDate || {}).sort((a, b) => {
    if (a === 'Unknown') return 1;
    if (b === 'Unknown') return -1;
    return new Date(b).getTime() - new Date(a).getTime();
  });

  const pageTitle = predicateParam
    ? PREDICATE_LABELS[predicateParam] || predicateParam
    : 'Timeline';
  const pageDescription = predicateParam
    ? `All ${PREDICATE_LABELS[predicateParam]?.toLowerCase() || predicateParam.toLowerCase()} from the last 90 days`
    : 'Recent events from the last 90 days';

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">{pageTitle}</h1>
        {predicateParam && (
          <Link
            to="/timeline"
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            View All Events
          </Link>
        )}
      </div>
      <p className="text-gray-500 mb-6">{pageDescription}</p>

      {sortedDates.length === 0 ? (
        <EmptyState
          title="No events yet"
          description="Run the pipeline to extract events from news."
        />
      ) : (
        <div className="space-y-8">
          {sortedDates.map((dateKey) => (
            <div key={dateKey}>
              <h2 className="text-lg font-semibold text-gray-700 mb-4 sticky top-16 bg-gray-50 py-2">
                {dateKey === 'Unknown' ? 'Date Unknown' : formatDate(dateKey)}
              </h2>
              <div className="space-y-3">
                {groupedByDate![dateKey].map((rel) => (
                  <div
                    key={rel.id}
                    className="bg-white rounded-lg shadow-sm border border-gray-200 p-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center flex-wrap gap-2">
                        <EntityTag
                          id={rel.subject.id}
                          name={rel.subject.name}
                          type={rel.subject.entity_type}
                        />
                        <EventTag predicate={rel.predicate} />
                        <EntityTag
                          id={rel.object.id}
                          name={rel.object.name}
                          type={rel.object.entity_type}
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <ConfidenceBadge confidence={rel.confidence} />
                        <SourceLink url={rel.source_url} />
                      </div>
                    </div>
                    {rel.context && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                        {rel.context}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
