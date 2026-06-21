import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">Commission Tracking</h1><ApiPanel title="Commission Tracking" endpoint="/dealers/commissions" columns={[{ label: 'Dealer', value: (row: any) => row.dealer?.companyName }, { label: 'Amount', value: (row: any) => `$${row.amount}` }, { label: 'Status', value: (row: any) => row.status }]} /></PortalShell>; }
