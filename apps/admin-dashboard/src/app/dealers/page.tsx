import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Dealer Management</h1></div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Primary Action</button>
      </div>
      <ApiPanel title="Dealer Management" endpoint="/dealers" columns={[{ label: 'Company', value: (row: any) => row.companyName }, { label: 'Status', value: (row: any) => row.status }, { label: 'Commission', value: (row: any) => `${row.commissionRate ?? 0}%` }]} />
    </AdminShell>
  );
}
