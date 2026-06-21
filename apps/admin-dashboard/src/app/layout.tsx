import './globals.css';
import type { Metadata } from 'next';
import { QueryProvider } from '../providers/query-provider';

export const metadata: Metadata = { title: 'Admin Dashboard', description: 'Revenue, bookings, technicians, dealers, customers, warranties, inventory, and analytics.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><QueryProvider>{children}</QueryProvider></body></html>;
}
