import * as React from 'react';
import { cn } from './cn';

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'ghost' };

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  const styles = {
    primary: 'bg-slate-950 text-white hover:bg-slate-800',
    secondary: 'bg-slate-100 text-slate-950 hover:bg-slate-200',
    ghost: 'bg-transparent text-slate-950 hover:bg-slate-100',
  }[variant];
  return <button className={cn('rounded-md px-4 py-2 text-sm font-medium transition', styles, className)} {...props} />;
}
