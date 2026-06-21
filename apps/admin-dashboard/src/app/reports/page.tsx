import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Reporting & Analytics</h1></div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Download Report</button>
      </div>
      <ApiPanel title="Operational Report" endpoint="/reports/operational" columns={[{ label: 'Metric', value: (row: any) => row.key }, { label: 'Value', value: (row: any) => JSON.stringify(row.value) }]} />
    </AdminShell>
  );
}
