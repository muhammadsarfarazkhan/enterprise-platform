import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">My Bookings</h1><ApiPanel title="My Bookings" endpoint="/portal/bookings" columns={[{ label: 'Status', value: (row: any) => row.status }, { label: 'Scheduled', value: (row: any) => row.scheduledDate ? new Date(row.scheduledDate).toLocaleString() : "-" }, { label: 'Technician', value: (row: any) => row.technician?.user?.email ?? "Unassigned" }]} /></PortalShell>; }
