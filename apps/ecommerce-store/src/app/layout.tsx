import './globals.css';
import type { Metadata } from 'next';
import { QueryProvider } from '../providers/query-provider';

export const metadata: Metadata = { title: 'eCommerce Store', description: 'Product catalog, carts, orders, payments, and warranty-linked purchases.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><QueryProvider>{children}</QueryProvider></body></html>;
}
