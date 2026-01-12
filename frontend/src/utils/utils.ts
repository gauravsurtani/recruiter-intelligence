import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

export function formatConfidence(confidence: number): string {
  return `${Math.round(confidence * 100)}%`;
}

export function getEntityTypeColor(type: string): string {
  const colors: Record<string, string> = {
    company: 'bg-blue-100 text-blue-800',
    person: 'bg-purple-100 text-purple-800',
    investor: 'bg-green-100 text-green-800',
    group: 'bg-gray-100 text-gray-800',
  };
  return colors[type] || colors.group;
}

export function getPredicateColor(predicate: string): string {
  const colors: Record<string, string> = {
    ACQUIRED: 'bg-orange-100 text-orange-800',
    FUNDED_BY: 'bg-green-100 text-green-800',
    HIRED_BY: 'bg-blue-100 text-blue-800',
    DEPARTED_FROM: 'bg-red-100 text-red-800',
    LAID_OFF: 'bg-red-100 text-red-800',
    FOUNDED: 'bg-purple-100 text-purple-800',
    CEO_OF: 'bg-indigo-100 text-indigo-800',
    CTO_OF: 'bg-indigo-100 text-indigo-800',
    CFO_OF: 'bg-indigo-100 text-indigo-800',
  };
  return colors[predicate] || 'bg-gray-100 text-gray-800';
}

export function getConfidenceColor(confidence: number): string {
  if (confidence >= 0.8) return 'bg-green-100 text-green-800';
  if (confidence >= 0.5) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function getDomainFromUrl(url: string | null): string {
  if (!url) return '-';
  try {
    const domain = new URL(url).hostname;
    return domain.replace('www.', '');
  } catch {
    return '-';
  }
}
