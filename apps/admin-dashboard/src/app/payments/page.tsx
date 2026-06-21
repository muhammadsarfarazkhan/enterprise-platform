import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Payment Management</h1></div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Primary Action</button>
      </div>
      <ApiPanel title="Payment Management" endpoint="/orders" columns={[{ label: 'Number', value: (row: any) => row.number }, { label: 'Customer', value: (row: any) => row.customer?.user?.email ?? "-" }, { label: 'Status', value: (row: any) => row.status }, { label: 'Total', value: (row: any) => `$${row.total}` }]} />
    </AdminShell>
  );
}
