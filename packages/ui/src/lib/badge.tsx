import type { ReactNode } from 'react';
import { cn } from './cn';

export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn('rounded-full bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700', className)}>{children}</span>;
}
