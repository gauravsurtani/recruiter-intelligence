import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useSearch } from '../hooks/useApi';
import { EntityTag } from '../components/shared/EntityTag';
import { EventTag } from '../components/shared/EventTag';
import { ConfidenceBadge } from '../components/shared/ConfidenceBadge';
import { SourceLink } from '../components/shared/SourceLink';
import { LoadingSpinner } from '../components/shared/LoadingState';
import { EmptyState } from '../components/shared/EmptyState';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [query, setQuery] = useState(initialQuery);

  const { data, isLoading, isFetching } = useSearch(query);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setQuery(inputValue);
    setSearchParams(inputValue ? { q: inputValue } : {});
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Search</h1>

      {/* Search Form */}
      <form onSubmit={handleSearch} className="mb-8">
        <div className="relative max-w-2xl">
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Search companies, people, investors..."
            className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
          />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <button
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
        </div>
      </form>

      {/* Results */}
      {isLoading && <LoadingSpinner />}

      {!isLoading && query && !data?.total_results && (
        <EmptyState
          title="No results found"
          description={`No entities or relationships match "${query}"`}
        />
      )}

      {data && data.total_results > 0 && (
        <div className="space-y-8" data-testid="search-results">
          {/* Entity Results */}
          {data.results.entities.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Entities ({data.results.entities.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider bg-gray-50">
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Type</th>
                      <th className="px-6 py-3">Mentions</th>
                      <th className="px-6 py-3">First Seen</th>
                      <th className="px-6 py-3">Last Seen</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.results.entities.map((entity) => (
                      <tr key={entity.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <EntityTag
                            id={entity.id}
                            name={entity.name}
                            type={entity.entity_type}
                          />
                        </td>
                        <td className="px-6 py-4 text-gray-600 capitalize">
                          {entity.entity_type}
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {entity.mention_count}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {entity.first_seen || '-'}
                        </td>
                        <td className="px-6 py-4 text-gray-500 text-sm">
                          {entity.last_seen || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Relationship Results */}
          {data.results.relationships.length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="px-6 py-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Relationships ({data.results.relationships.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider bg-gray-50">
                      <th className="px-6 py-3">Subject</th>
                      <th className="px-6 py-3">Event</th>
                      <th className="px-6 py-3">Object</th>
                      <th className="px-6 py-3">Confidence</th>
                      <th className="px-6 py-3">Source</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {data.results.relationships.map((rel) => (
                      <tr key={rel.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <EntityTag
                            id={rel.subject.id}
                            name={rel.subject.name}
                            type={rel.subject.entity_type}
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
                          />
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
            </div>
          )}

          {isFetching && (
            <div className="text-center text-gray-500 text-sm">
              Refreshing...
            </div>
          )}
        </div>
      )}
    </div>
  );
}
