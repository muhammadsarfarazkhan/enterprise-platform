'use client';
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';

type PanelProps = {
  title: string;
  endpoint: string;
  empty?: string;
  columns?: { label: string; value: (row: any) => React.ReactNode }[];
};

export function ApiPanel({ title, endpoint, empty = 'No records found.', columns }: PanelProps) {
  const query = useQuery({ queryKey: [endpoint], queryFn: () => api.get<any[]>(endpoint), retry: false });
  const rows = useMemo(() => {
    if (Array.isArray(query.data)) return query.data;
    if (query.data && typeof query.data === 'object') return Object.entries(query.data).map(([key, value]) => ({ key, value }));
    return [];
  }, [query.data]);
  return (
    <section className="rounded-2xl border bg-white shadow-sm">
      <div className="flex items-center justify-between border-b p-5">
        <h2 className="font-semibold">{title}</h2>
        {query.isLoading ? <span className="text-xs text-slate-400">Loading</span> : null}
      </div>
      {query.error ? <div className="p-5 text-sm text-amber-700">Connect API token to load live data. Endpoint: {endpoint}</div> : null}
      {!query.error && rows.length === 0 ? <div className="p-5 text-sm text-slate-500">{empty}</div> : null}
      {rows.length > 0 ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500"><tr>{(columns ?? Object.keys(rows[0]).slice(0, 5).map((key) => ({ label: key, value: (row: any) => String(row[key] ?? '') }))).map((column) => <th key={column.label} className="px-5 py-3 font-medium">{column.label}</th>)}</tr></thead>
            <tbody>{rows.map((row: any) => <tr key={row.id ?? JSON.stringify(row).slice(0, 20)} className="border-t">{(columns ?? Object.keys(row).slice(0, 5).map((key) => ({ label: key, value: (r: any) => String(r[key] ?? '') }))).map((column) => <td key={column.label} className="px-5 py-3">{column.value(row)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
