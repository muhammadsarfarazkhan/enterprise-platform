import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">My Payments</h1><ApiPanel title="My Payments" endpoint="/portal/invoices" columns={[{ label: 'Invoice', value: (row: any) => row.number }, { label: 'Status', value: (row: any) => row.status }, { label: 'Amount', value: (row: any) => `$${row.amount}` }]} /></PortalShell>; }
