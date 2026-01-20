import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Bell, Trash2, Plus } from 'lucide-react';
import { useWatchlist, useRemoveFromWatchlist } from '../hooks/useApi';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { EventTag } from '../components/shared/EventTag';
import { formatDate, cn } from '../utils/utils';

export default function WatchlistPage() {
  const { data, isLoading, error, refetch } = useWatchlist();
  const removeFromWatchlist = useRemoveFromWatchlist();
  const [removing, setRemoving] = useState<number | null>(null);

  const handleRemove = async (entityId: number) => {
    setRemoving(entityId);
    try {
      await removeFromWatchlist.mutateAsync(entityId);
      refetch();
    } finally {
      setRemoving(null);
    }
  };

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Watchlist</h1>
        <p className="text-gray-500 mb-6">Loading...</p>
        <LoadingState rows={5} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load watchlist"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  const watchedItems = data?.watched || [];
  const recentActivity = data?.recent_activity || [];
  const unseenCount = data?.unseen_count || 0;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Eye className="h-6 w-6" />
            Watchlist
            {unseenCount > 0 && (
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                {unseenCount} new
              </span>
            )}
          </h1>
        </div>
        <p className="text-gray-500">
          Track companies and people. Get notified when there's new activity.
        </p>
      </div>

      {/* Watched Entities */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Watching ({watchedItems.length})
          </h2>
          <Link
            to="/search"
            className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800"
          >
            <Plus className="h-4 w-4 mr-1" />
            Add from search
          </Link>
        </div>

        {watchedItems.length === 0 ? (
          <EmptyState
            title="No entities watched"
            description="Search for companies or people and add them to your watchlist."
            actionLabel="Search"
            actionHref="/search"
          />
        ) : (
          <div className="divide-y divide-gray-100">
            {watchedItems.map((item) => (
              <div
                key={item.entity_id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={cn(
                      'w-2 h-2 rounded-full',
                      item.priority === 'high'
                        ? 'bg-red-500'
                        : item.priority === 'medium'
                        ? 'bg-yellow-500'
                        : 'bg-gray-300'
                    )}
                  />
                  <div>
                    <Link
                      to={`/entity/${item.entity_id}`}
                      className="font-medium text-gray-900 hover:text-blue-600"
                    >
                      {item.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={cn(
                          'text-xs px-2 py-0.5 rounded',
                          item.entity_type === 'company'
                            ? 'bg-blue-100 text-blue-700'
                            : item.entity_type === 'person'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                        )}
                      >
                        {item.entity_type}
                      </span>
                      {item.notes && (
                        <span className="text-xs text-gray-500">{item.notes}</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400">
                    Added {formatDate(item.created_at)}
                  </span>
                  <button
                    onClick={() => handleRemove(item.entity_id)}
                    disabled={removing === item.entity_id}
                    className="p-2 text-gray-400 hover:text-red-600 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Recent Activity (Last 7 days)
          </h2>
        </div>

        {recentActivity.length === 0 ? (
          <div className="px-6 py-8 text-center text-gray-500">
            No recent activity for watched entities.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentActivity.map((activity, idx) => (
              <div
                key={`${activity.rel_id}-${idx}`}
                className="px-6 py-4 hover:bg-gray-50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2 flex-wrap">
                    <Link
                      to={`/entity/${activity.entity_id}`}
                      className="font-medium text-gray-900 hover:text-blue-600"
                    >
                      {activity.name}
                    </Link>
                    <EventTag predicate={activity.predicate} />
                    <span className="text-gray-600">{activity.related_entity}</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {activity.event_date
                      ? formatDate(activity.event_date)
                      : formatDate(activity.created_at)}
                  </span>
                </div>
                {activity.context && (
                  <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                    {activity.context}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
