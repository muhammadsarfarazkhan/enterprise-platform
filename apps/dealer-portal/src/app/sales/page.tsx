import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">Orders & Sales</h1><ApiPanel title="Orders & Sales" endpoint="/orders" columns={[{ label: 'Order', value: (row: any) => row.number }, { label: 'Status', value: (row: any) => row.status }, { label: 'Total', value: (row: any) => `$${row.total}` }]} /></PortalShell>; }
