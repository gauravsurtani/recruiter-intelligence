import { Link } from 'react-router-dom';
import { useStats, useRelationships } from '../hooks/useApi';
import { StatCard } from '../components/shared/StatCard';
import { EntityTag } from '../components/shared/EntityTag';
import { ConfidenceBadge } from '../components/shared/ConfidenceBadge';
import { SourceLink } from '../components/shared/SourceLink';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';

function RecentEventsTable({
  title,
  predicate,
  viewAllHref,
}: {
  title: string;
  predicate: string;
  viewAllHref: string;
}) {
  const { data, isLoading, error, refetch } = useRelationships({
    predicate: predicate as any,
    limit: 5,
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-900">{title}</h2>
        <Link
          to={viewAllHref}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          View All
        </Link>
      </div>
      <div className="p-4">
        {isLoading && <LoadingState rows={3} />}
        {error && (
          <ErrorState
            message={error.message}
            onRetry={() => refetch()}
          />
        )}
        {data && data.data.length === 0 && (
          <EmptyState
            title="No events yet"
            description="Run the pipeline to extract events from news."
          />
        )}
        {data && data.data.length > 0 && (
          <table className="w-full">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                <th className="pb-2">Subject</th>
                <th className="pb-2">Object</th>
                <th className="pb-2">Confidence</th>
                <th className="pb-2">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.data.map((rel) => (
                <tr key={rel.id}>
                  <td className="py-3">
                    <EntityTag
                      id={rel.subject.id}
                      name={rel.subject.name}
                      type={rel.subject.entity_type}
                    />
                  </td>
                  <td className="py-3">
                    <EntityTag
                      id={rel.object.id}
                      name={rel.object.name}
                      type={rel.object.entity_type}
                    />
                  </td>
                  <td className="py-3">
                    <ConfidenceBadge confidence={rel.confidence} />
                  </td>
                  <td className="py-3">
                    <SourceLink url={rel.source_url} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: stats, isLoading, error, refetch } = useStats();

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className="h-24 bg-gray-200 rounded-lg animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load dashboard"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  const enrichmentColor =
    (stats?.enrichment.coverage ?? 0) > 50
      ? 'text-green-600'
      : (stats?.enrichment.coverage ?? 0) > 20
      ? 'text-yellow-600'
      : 'text-gray-500';

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard
          label="Total Entities"
          value={stats?.entities.total ?? 0}
        />
        <StatCard
          label="Total Relationships"
          value={stats?.relationships.total ?? 0}
        />
        <StatCard
          label="Articles Processed"
          value={stats?.articles.total ?? 0}
        />
        <StatCard
          label="High Signal Articles"
          value={stats?.articles.high_signal ?? 0}
        />
        <StatCard
          label="Enrichment Coverage"
          value={`${stats?.enrichment.coverage ?? 0}%`}
          subValue={`${stats?.enrichment.enriched ?? 0}/${stats?.enrichment.total ?? 0}`}
          colorClass={enrichmentColor}
        />
      </div>

      {/* Recent Events Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RecentEventsTable
          title="Recent Acquisitions"
          predicate="ACQUIRED"
          viewAllHref="/search?event_type=ACQUIRED"
        />
        <RecentEventsTable
          title="Recent Funding"
          predicate="FUNDED_BY"
          viewAllHref="/search?event_type=FUNDED_BY"
        />
        <RecentEventsTable
          title="Recent Hires"
          predicate="HIRED_BY"
          viewAllHref="/search?event_type=HIRED_BY"
        />
        <RecentEventsTable
          title="Recent Departures"
          predicate="DEPARTED_FROM"
          viewAllHref="/search?event_type=DEPARTED_FROM"
        />
      </div>
    </div>
  );
}
