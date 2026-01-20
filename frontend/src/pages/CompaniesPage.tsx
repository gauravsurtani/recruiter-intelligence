import { Link } from 'react-router-dom';
import { ExternalLink, Download } from 'lucide-react';
import { useCompanies } from '../hooks/useApi';
import { LoadingState } from '../components/shared/LoadingState';
import { ErrorState } from '../components/shared/ErrorState';
import { EmptyState } from '../components/shared/EmptyState';
import { cn } from '../utils/utils';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function CompaniesPage() {
  const { data, isLoading, error, refetch } = useCompanies({ limit: 50 });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          High-Value Companies
        </h1>
        <p className="text-gray-500 mb-6">Loading...</p>
        <LoadingState rows={10} />
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Failed to load companies"
        message={error.message}
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold text-gray-900">
          High-Value Companies
        </h1>
        <a
          href={`${API_URL}/api/companies/export`}
          className="inline-flex items-center px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </a>
      </div>
      <p className="text-gray-500 mb-1">
        Companies ranked by recruiting opportunity signals: funding,
        acquisitions, hiring activity, departures.
      </p>
      <p className="text-gray-400 text-sm mb-6">
        Showing {data?.data.length ?? 0} companies with signals
        (from {data?.metadata.total_companies ?? 0} total)
      </p>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Companies by Recruiting Value
          </h2>
        </div>
        <div className="overflow-x-auto">
          {data?.data.length === 0 ? (
            <EmptyState
              title="No companies with signals yet"
              description="Run the pipeline to extract entities from news."
              actionLabel="View Pipeline"
              actionHref="/pipeline"
            />
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-500 uppercase tracking-wider bg-gray-50">
                  <th className="px-6 py-3">Score</th>
                  <th className="px-6 py-3">Company</th>
                  <th className="px-6 py-3">Source</th>
                  <th className="px-6 py-3">Signals</th>
                  <th className="px-6 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data?.data.map((company, index) => (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4" data-testid={`company-score-${index}`}>
                      <span className="text-lg font-bold text-blue-600">
                        {company.score}
                      </span>
                    </td>
                    <td className="px-6 py-4" data-testid={`company-name-${index}`}>
                      <Link
                        to={`/entity/${company.id}`}
                        className="text-gray-900 hover:text-blue-600 font-medium"
                        data-testid={`company-link-${index}`}
                      >
                        {company.name}
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={cn(
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          company.source_type === 'news'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        )}
                      >
                        {company.source_type === 'news' ? 'News' : 'SEC'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {company.signals.map((signal, i) => (
                          <span
                            key={i}
                            className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            {signal}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/search?q=${encodeURIComponent(company.name)}`}
                          className="text-sm text-blue-600 hover:text-blue-800"
                        >
                          Events
                        </Link>
                        <a
                          href={`https://linkedin.com/company/${company.name.toLowerCase().replace(/\s+/g, '-')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800"
                        >
                          LinkedIn
                          <ExternalLink className="ml-1 h-3 w-3" />
                        </a>
                      </div>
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
