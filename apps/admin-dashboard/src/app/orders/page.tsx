import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Orders</h1></div>
      </div>
      <ApiPanel title="Orders" endpoint="/orders" columns={[{ label: 'Number', value: (row: any) => row.number }, { label: 'Status', value: (row: any) => row.status }, { label: 'Total', value: (row: any) => `$${row.total}` }]} />
    </AdminShell>
  );
}
