import { useRelationships } from '../hooks/useApi';
import { EntityTag } from '../components/shared/EntityTag';
import { EventTag } from '../components/shared/EventTag';
import { ConfidenceBadge } from '../components/shared/ConfidenceBadge';
import { SourceLink } from '../components/shared/SourceLink';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { formatDate } from '../utils/utils';

export default function TimelinePage() {
  const { data, isLoading, error, refetch } = useRelationships({
    limit: 100,
    days: 30,
  });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Timeline</h1>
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

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Timeline</h1>
      <p className="text-gray-500 mb-6">
        Recent events from the last 30 days
      </p>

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
