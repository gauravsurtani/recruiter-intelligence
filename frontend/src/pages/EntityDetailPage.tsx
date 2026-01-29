import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ExternalLink, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { useEntity, useAddToWatchlist, useRemoveFromWatchlist, useWatchlist } from '../hooks/useApi';
import { EntityTag } from '../components/shared/EntityTag';
import { EventTag } from '../components/shared/EventTag';
import { ConfidenceBadge } from '../components/shared/ConfidenceBadge';
import { SourceLink } from '../components/shared/SourceLink';
import { StatCard } from '../components/shared/StatCard';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { formatDate, cn } from '../utils/utils';

export default function EntityDetailPage() {
  const { entityId } = useParams<{ entityId: string }>();
  const parsedEntityId = entityId ? parseInt(entityId) : undefined;
  const { data, isLoading, error, refetch } = useEntity(parsedEntityId);
  const { data: watchlistData, refetch: refetchWatchlist } = useWatchlist();
  const addToWatchlist = useAddToWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();
  const [watchLoading, setWatchLoading] = useState(false);

  const isWatched = watchlistData?.watched.some((w) => w.entity_id === parsedEntityId);

  const handleToggleWatch = async () => {
    if (!parsedEntityId) return;
    setWatchLoading(true);
    try {
      if (isWatched) {
        await removeFromWatchlist.mutateAsync(parsedEntityId);
      } else {
        await addToWatchlist.mutateAsync({ entityId: parsedEntityId });
      }
      refetchWatchlist();
    } finally {
      setWatchLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div>
        <div className="h-8 w-48 bg-gray-200 rounded animate-pulse mb-6" />
        <LoadingState rows={5} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load entity"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  if (!data) {
    return <EmptyState title="Entity not found" />;
  }

  const { entity, relationships, tags, enrichment, stats } = data;
  const allRelationships = [
    ...relationships.as_subject,
    ...relationships.as_object,
  ];

  return (
    <div>
      {/* Back link */}
      <Link
        to="/"
        className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        Back to Dashboard
      </Link>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-3">
            <span
              className={cn(
                'px-3 py-1 rounded-full text-sm font-medium capitalize',
                entity.entity_type === 'company' && 'bg-blue-100 text-blue-800',
                entity.entity_type === 'person' && 'bg-purple-100 text-purple-800',
                entity.entity_type === 'investor' && 'bg-green-100 text-green-800'
              )}
            >
              {entity.entity_type}
            </span>
          </div>
          <button
            onClick={handleToggleWatch}
            disabled={watchLoading}
            className={cn(
              'inline-flex items-center px-4 py-2 rounded-md text-sm font-medium transition-colors',
              isWatched
                ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
              watchLoading && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isWatched ? (
              <>
                <EyeOff className="h-4 w-4 mr-2" />
                Unwatch
              </>
            ) : (
              <>
                <Eye className="h-4 w-4 mr-2" />
                Watch
              </>
            )}
          </button>
        </div>
        <h1 className="text-3xl font-bold text-gray-900">{entity.name}</h1>
      </div>

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-medium text-gray-500 mb-2">Tags</h2>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Mentions" value={entity.mention_count} />
        <StatCard label="Relationships" value={stats.total_relationships} />
        <StatCard
          label="First Seen"
          value={entity.first_seen ? formatDate(entity.first_seen) : '-'}
        />
        <StatCard
          label="Last Seen"
          value={entity.last_seen ? formatDate(entity.last_seen) : '-'}
        />
      </div>

      {/* Enrichment Data */}
      {enrichment && Object.keys(enrichment).length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">
              Enrichment Data
            </h2>
          </div>
          <div className="p-6">
            <dl className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(enrichment).map(([key, value]) => {
                if (value === null || value === undefined || value === '') return null;
                const label = key.replace(/_/g, ' ');

                // Render arrays as comma-separated tags
                if (Array.isArray(value)) {
                  return (
                    <div key={key}>
                      <dt className="text-sm font-medium text-gray-500 capitalize">{label}</dt>
                      <dd className="mt-1 flex flex-wrap gap-1">
                        {value.map((item, i) => (
                          <span key={i} className="inline-flex px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-700">
                            {String(item)}
                          </span>
                        ))}
                      </dd>
                    </div>
                  );
                }

                // Render nested objects as key-value pairs
                if (typeof value === 'object') {
                  return (
                    <div key={key} className="md:col-span-2">
                      <dt className="text-sm font-medium text-gray-500 capitalize mb-1">{label}</dt>
                      <dd className="mt-1 bg-gray-50 rounded-md p-3 space-y-1">
                        {Object.entries(value as Record<string, unknown>).map(([k, v]) => (
                          <div key={k} className="flex gap-2 text-sm">
                            <span className="text-gray-500 capitalize whitespace-nowrap">{k.replace(/_/g, ' ')}:</span>
                            <span className="text-gray-900">{String(v)}</span>
                          </div>
                        ))}
                      </dd>
                    </div>
                  );
                }

                // Render URLs as links
                const strValue = String(value);
                if (strValue.startsWith('http://') || strValue.startsWith('https://')) {
                  return (
                    <div key={key}>
                      <dt className="text-sm font-medium text-gray-500 capitalize">{label}</dt>
                      <dd className="mt-1">
                        <a href={strValue} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:text-blue-800 underline">
                          {strValue.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}
                        </a>
                      </dd>
                    </div>
                  );
                }

                // Render plain values
                return (
                  <div key={key}>
                    <dt className="text-sm font-medium text-gray-500 capitalize">{label}</dt>
                    <dd className="mt-1 text-sm text-gray-900">{strValue}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      )}

      {/* Relationships */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Relationships ({allRelationships.length})
          </h2>
        </div>
        {allRelationships.length === 0 ? (
          <EmptyState
            title="No relationships"
            description="No relationships found for this entity."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider bg-gray-50">
                  <th className="px-6 py-3">Subject</th>
                  <th className="px-6 py-3">Event</th>
                  <th className="px-6 py-3">Object</th>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Confidence</th>
                  <th className="px-6 py-3">Source</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {allRelationships.map((rel) => (
                  <tr key={rel.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <EntityTag
                        id={rel.subject.id}
                        name={rel.subject.name}
                        type={rel.subject.entity_type}
                        linkable={rel.subject.id !== entity.id}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <EventTag predicate={rel.predicate} />
                    </td>
                    <td className="px-6 py-4">
                      <EntityTag
                        id={rel.object.id}
                        name={rel.object.name}
                        type={rel.object.entity_type}
                        linkable={rel.object.id !== entity.id}
                      />
                    </td>
                    <td className="px-6 py-4 text-gray-500 text-sm">
                      {rel.event_date ? formatDate(rel.event_date) : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <ConfidenceBadge confidence={rel.confidence} />
                    </td>
                    <td className="px-6 py-4">
                      <SourceLink url={rel.source_url} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* External Links */}
      <div className="mt-8 flex flex-wrap gap-3">
        <a
          href={`https://www.google.com/search?q=${encodeURIComponent(entity.name)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Search Google
          <ExternalLink className="ml-2 h-4 w-4" />
        </a>
        <a
          href={`https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(entity.name)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          Search LinkedIn
          <ExternalLink className="ml-2 h-4 w-4" />
        </a>
        {entity.entity_type === 'company' && (
          <a
            href={`https://www.crunchbase.com/textsearch?q=${encodeURIComponent(entity.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Search Crunchbase
            <ExternalLink className="ml-2 h-4 w-4" />
          </a>
        )}
      </div>
    </div>
  );
}
