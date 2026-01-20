import { Link } from 'react-router-dom';
import { ExternalLink, Download } from 'lucide-react';
import { useCandidates } from '../hooks/useApi';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { cn } from '../utils/utils';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function CandidatesPage() {
  const { data, isLoading, error, refetch } = useCandidates({ limit: 100 });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Founders & Executives
        </h1>
        <p className="text-gray-500 mb-6">Loading...</p>
        <LoadingState rows={10} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load candidates"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">
          Founders & Executives
        </h1>
        <a
          href={`${API_URL}/api/candidates/export`}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </a>
      </div>
      <p className="text-gray-500 mb-1">
        People at startups ranked by role and availability signals. Includes
        founders, executives, and officers.
      </p>
      <p className="text-gray-400 text-sm mb-6">
        Showing {data?.data.length ?? 0} people with company relationships
        (from {data?.metadata.total_people ?? 0} total)
      </p>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Startup Leaders by Value
          </h2>
        </div>
        <div className="overflow-x-auto">
          {data?.data.length === 0 ? (
            <EmptyState
              title="No candidates yet"
              description="Run the pipeline to extract entities from news."
              actionLabel="View Pipeline"
              actionHref="/pipeline"
            />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider bg-gray-50">
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Name</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Source</th>
                  <th className="px-6 py-3">Signals</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.data.map((candidate) => (
                  <tr key={candidate.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <span className="text-lg font-bold text-blue-600">
                        {candidate.score}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/entity/${candidate.id}`}
                        className="text-gray-900 hover:text-blue-600 font-medium"
                      >
                        {candidate.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {candidate.role || '-'}
                    </td>
                    <td className="px-6 py-4 text-gray-600">
                      {candidate.current_company || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          candidate.is_from_news
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        )}
                      >
                        {candidate.is_from_news ? 'News' : 'SEC'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {candidate.signals.slice(0, 3).map((signal, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800"
                          >
                            {signal}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <a
                        href={`https://www.linkedin.com/search/results/all/?keywords=${encodeURIComponent(candidate.name)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800"
                      >
                        LinkedIn
                        <ExternalLink className="ml-1 h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
