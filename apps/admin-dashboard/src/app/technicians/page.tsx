import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Technician Management</h1></div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Primary Action</button>
      </div>
      <ApiPanel title="Technician Management" endpoint="/technicians" columns={[{ label: 'Technician', value: (row: any) => row.user?.email }, { label: 'Availability', value: (row: any) => row.availability }, { label: 'Skills', value: (row: any) => (row.skills ?? []).join(", ") }]} />
    </AdminShell>
  );
}
