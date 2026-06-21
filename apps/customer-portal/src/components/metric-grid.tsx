'use client';
import { useQuery } from '@tanstack/react-query';
import { MetricCard } from '@enterprise/ui';
import { api } from '../lib/api';

export function MetricGrid({ endpoint = '/portal/dashboard' }: { endpoint?: string }) {
  const query = useQuery({ queryKey: [endpoint], queryFn: () => api.get<Record<string, any>>(endpoint), retry: false });
  const data = query.data ?? {};
  const entries = Object.entries(data).filter(([key]) => key !== 'role').slice(0, 8);
  if (query.error) {
    return <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">Live metrics need a valid access token in localStorage. The UI is wired to {endpoint}.</div>;
  }
  return <section className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">{entries.map(([key, value]) => <MetricCard key={key} label={key.replace(/([A-Z])/g, ' $1')} value={String(value ?? 0)} helper="Live API metric" />)}</section>;
}
