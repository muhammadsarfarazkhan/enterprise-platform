import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">Dealer Customers</h1><ApiPanel title="Dealer Customers" endpoint="/customers" columns={[{ label: 'Customer', value: (row: any) => row.user?.email }, { label: 'Phone', value: (row: any) => row.phone ?? "-" }, { label: 'Address', value: (row: any) => row.address ?? "-" }]} /></PortalShell>; }
