// Entity Types
export type EntityType = 'company' | 'person' | 'investor' | 'group';

// Relationship/Event Types
export type Predicate =
  | 'ACQUIRED'
  | 'FUNDED_BY'
  | 'HIRED_BY'
  | 'DEPARTED_FROM'
  | 'LAID_OFF'
  | 'FOUNDED'
  | 'CEO_OF'
  | 'CTO_OF'
  | 'CFO_OF'
  | 'OFFICER_OF'
  | 'EXECUTIVE_OF'
  | 'DIRECTOR_OF'
  | 'INVESTED_IN';

// Core Entity
export interface Entity {
  id: number;
  name: string;
  normalized_name: string;
  entity_type: EntityType;
  attributes: Record<string, unknown>;
  mention_count: number;
  first_seen: string | null;
  last_seen: string | null;
}

export interface EntitySummary {
  id: number;
  name: string;
  entity_type: EntityType;
}

// Relationship
export interface Relationship {
  id: number;
  subject: EntitySummary;
  predicate: Predicate;
  object: EntitySummary;
  event_date: string | null;
  confidence: number;
  context: string;
  source_url: string;
  metadata: Record<string, unknown>;
}

// Dashboard Stats
export interface StatsResponse {
  entities: {
    total: number;
    by_type: Record<EntityType, number>;
  };
  relationships: {
    total: number;
    by_type: Record<Predicate, number>;
  };
  articles: {
    total: number;
    high_signal: number;
  };
  enrichment: {
    coverage: number;
    enriched: number;
    total: number;
  };
}

// Scored Company
export interface ScoredCompany {
  id: number;
  name: string;
  score: number;
  signals: string[];
  source_type: 'news' | 'sec';
}

// Scored Candidate
export interface ScoredCandidate {
  id: number;
  name: string;
  score: number;
  signals: string[];
  current_company: string | null;
  role: string | null;
  is_from_news: boolean;
}

// Pagination
export interface Pagination {
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface PagePagination {
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
}

// API Responses
export interface RelationshipsResponse {
  data: Relationship[];
  pagination: Pagination;
}

export interface CompaniesResponse {
  data: ScoredCompany[];
  pagination: Pagination;
  metadata: {
    total_companies: number;
    filtered_companies: number;
  };
}

export interface CandidatesResponse {
  data: ScoredCandidate[];
  pagination: Pagination;
  metadata: {
    total_people: number;
  };
}

export interface EntitiesResponse {
  data: Entity[];
  pagination: PagePagination;
}

export interface EntityDetailResponse {
  entity: Entity;
  relationships: {
    as_subject: Relationship[];
    as_object: Relationship[];
  };
  tags: string[];
  enrichment: Record<string, unknown> | null;
  stats: {
    total_relationships: number;
  };
}

export interface SearchResponse {
  query: string;
  results: {
    entities: Entity[];
    relationships: Relationship[];
  };
  total_results: number;
}

export interface HealthResponse {
  status: 'healthy' | 'unhealthy';
  timestamp: string;
  database: string;
  articles: number;
}

export interface Feed {
  name: string;
  url: string;
  enabled: boolean;
  priority: number;
  event_types: string[];
}

export interface PipelineStatus {
  last_run: string | null;
  last_stats: Record<string, number> | null;
  current: {
    entities: number;
    relationships: number;
    articles: number;
    high_signal: number;
  };
}

export interface WatchedEntity {
  id: number;
  entity_id: number;
  notes: string | null;
  priority: 'high' | 'medium' | 'low';
  created_at: string;
  name: string;
  entity_type: EntityType;
  mention_count: number;
}

export interface WatchlistActivity {
  entity_id: number;
  name: string;
  entity_type: EntityType;
  rel_id: number;
  predicate: Predicate;
  event_date: string | null;
  context: string | null;
  related_entity: string;
  created_at: string;
}

export interface WatchlistResponse {
  watched: WatchedEntity[];
  recent_activity: WatchlistActivity[];
  unseen_count: number;
}
