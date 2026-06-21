import Link from 'next/link';

const nav = [
  ['Overview', '/'], ['Users', '/users'], ['Dealers', '/dealers'], ['Technicians', '/technicians'], ['Bookings', '/bookings'], ['Warranties', '/warranties'], ['Inventory', '/inventory'], ['Payments', '/payments'], ['Orders', '/orders'], ['Reports', '/reports']
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r bg-white p-5 lg:block">
        <h1 className="text-lg font-bold">Enterprise Admin</h1>
        <nav className="mt-8 grid gap-1 text-sm">
          {nav.map(([label, href]) => <Link key={href} href={href} className="rounded-lg px-3 py-2 text-slate-600 hover:bg-slate-100 hover:text-slate-950">{label}</Link>)}
        </nav>
      </aside>
      <main className="lg:pl-64"><div className="mx-auto max-w-7xl p-6">{children}</div></main>
    </div>
  );
}
