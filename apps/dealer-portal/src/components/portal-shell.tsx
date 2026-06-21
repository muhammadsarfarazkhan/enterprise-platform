import Link from 'next/link';

const nav = [['Overview', '/'], ['Bookings', '/bookings'], ['Customers', '/customers'], ['Sales', '/sales'], ['Commissions', '/commissions']];
export function PortalShell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-7xl p-6"><nav className="mb-6 flex flex-wrap gap-2 text-sm">{nav.map(([label, href]) => <Link key={href} href={href} className="rounded-lg border bg-white px-3 py-2 hover:bg-slate-50">{label}</Link>)}</nav>{children}</main>;
}
