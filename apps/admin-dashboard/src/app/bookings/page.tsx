import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Booking Management</h1></div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Primary Action</button>
      </div>
      <ApiPanel title="Booking Management" endpoint="/bookings" columns={[{ label: 'Customer', value: (row: any) => row.customer?.user?.email }, { label: 'Technician', value: (row: any) => row.technician?.user?.email ?? "Unassigned" }, { label: 'Status', value: (row: any) => row.status }, { label: 'Scheduled', value: (row: any) => row.scheduledDate ? new Date(row.scheduledDate).toLocaleString() : "-" }]} />
    </AdminShell>
  );
}
