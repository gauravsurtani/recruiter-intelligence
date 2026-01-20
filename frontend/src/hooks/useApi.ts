import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import type {
  StatsResponse,
  RelationshipsResponse,
  CompaniesResponse,
  CandidatesResponse,
  EntitiesResponse,
  EntityDetailResponse,
  SearchResponse,
  HealthResponse,
  Feed,
  PipelineStatus,
  Predicate,
  WatchlistResponse,
} from '../api/types';

// Dashboard stats
export const useStats = () => {
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => api.get<StatsResponse>('/stats').then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
};

// Health check
export const useHealth = () => {
  return useQuery({
    queryKey: ['health'],
    queryFn: () => api.get<HealthResponse>('/health').then((r) => r.data),
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });
};

// Relationships
export const useRelationships = (options?: {
  predicate?: Predicate;
  limit?: number;
  offset?: number;
  days?: number;
}) => {
  const { predicate, limit = 50, offset = 0, days = 90 } = options || {};

  return useQuery({
    queryKey: ['relationships', predicate, limit, offset, days],
    queryFn: () =>
      api
        .get<RelationshipsResponse>('/relationships', {
          params: { predicate, limit, offset, days },
        })
        .then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
};

// Companies
export const useCompanies = (options?: { limit?: number; offset?: number }) => {
  const { limit = 50, offset = 0 } = options || {};

  return useQuery({
    queryKey: ['companies', limit, offset],
    queryFn: () =>
      api
        .get<CompaniesResponse>('/companies', {
          params: { limit, offset },
        })
        .then((r) => r.data),
    staleTime: 10 * 60 * 1000,
  });
};

// Candidates
export const useCandidates = (options?: {
  limit?: number;
  offset?: number;
  role?: string;
}) => {
  const { limit = 100, offset = 0, role } = options || {};

  return useQuery({
    queryKey: ['candidates', limit, offset, role],
    queryFn: () =>
      api
        .get<CandidatesResponse>('/candidates', {
          params: { limit, offset, role },
        })
        .then((r) => r.data),
    staleTime: 10 * 60 * 1000,
  });
};

// Entities
export const useEntities = (options?: {
  entity_type?: string;
  page?: number;
  page_size?: number;
  search?: string;
}) => {
  const { entity_type, page = 1, page_size = 50, search } = options || {};

  return useQuery({
    queryKey: ['entities', entity_type, page, page_size, search],
    queryFn: () =>
      api
        .get<EntitiesResponse>('/entities', {
          params: { entity_type, page, page_size, search },
        })
        .then((r) => r.data),
    staleTime: 5 * 60 * 1000,
  });
};

// Entity detail
export const useEntity = (entityId: number | undefined) => {
  return useQuery({
    queryKey: ['entity', entityId],
    queryFn: () =>
      api.get<EntityDetailResponse>(`/entity/${entityId}`).then((r) => r.data),
    enabled: !!entityId,
    staleTime: 5 * 60 * 1000,
  });
};

// Search
export const useSearch = (
  query: string,
  options?: {
    entity_type?: string;
    event_type?: string;
    limit?: number;
  }
) => {
  const { entity_type, event_type, limit = 20 } = options || {};

  return useQuery({
    queryKey: ['search', query, entity_type, event_type, limit],
    queryFn: () =>
      api
        .get<SearchResponse>('/search', {
          params: { q: query, entity_type, event_type, limit },
        })
        .then((r) => r.data),
    enabled: query.length >= 2,
    staleTime: 2 * 60 * 1000,
  });
};

// Feeds
export const useFeeds = () => {
  return useQuery({
    queryKey: ['feeds'],
    queryFn: () =>
      api.get<{ data: Feed[] }>('/feeds').then((r) => r.data.data),
    staleTime: 5 * 60 * 1000,
  });
};

// Pipeline status
export const usePipelineStatus = () => {
  return useQuery({
    queryKey: ['pipeline', 'status'],
    queryFn: () =>
      api.get<PipelineStatus>('/pipeline/status').then((r) => r.data),
    staleTime: 30 * 1000,
  });
};

// Watchlist
export const useWatchlist = () => {
  return useQuery({
    queryKey: ['watchlist'],
    queryFn: () =>
      api.get<WatchlistResponse>('/watchlist').then((r) => r.data),
    staleTime: 60 * 1000,
  });
};

export const useAddToWatchlist = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (params: { entityId: number; notes?: string; priority?: string }) =>
      api.post(`/watchlist/${params.entityId}`, null, {
        params: { notes: params.notes || '', priority: params.priority || 'medium' },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });
};

export const useRemoveFromWatchlist = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entityId: number) => api.delete(`/watchlist/${entityId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['watchlist'] });
    },
  });
};
