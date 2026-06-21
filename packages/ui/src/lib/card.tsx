import * as React from 'react';
import { cn } from './cn';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-xl border bg-white p-5 shadow-sm', className)} {...props} />;
}

export function MetricCard({ label, value, helper }: { label: string; value: string | number; helper?: string }) {
  return <Card><p className="text-sm text-slate-500">{label}</p><h3 className="mt-2 text-2xl font-semibold">{value}</h3>{helper && <p className="mt-1 text-xs text-slate-500">{helper}</p>}</Card>;
}
