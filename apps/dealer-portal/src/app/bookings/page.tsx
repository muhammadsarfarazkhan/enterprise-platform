import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">Dealer Bookings</h1><ApiPanel title="Dealer Bookings" endpoint="/portal/bookings" columns={[{ label: 'Customer', value: (row: any) => row.customer?.user?.email }, { label: 'Technician', value: (row: any) => row.technician?.user?.email ?? "Unassigned" }, { label: 'Status', value: (row: any) => row.status }]} /></PortalShell>; }
