import { PortalShell } from '../../components/portal-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <PortalShell><h1 className="mb-6 text-3xl font-bold">My Warranties</h1><ApiPanel title="My Warranties" endpoint="/portal/warranties" columns={[{ label: 'Number', value: (row: any) => row.warrantyNumber }, { label: 'Status', value: (row: any) => row.status }, { label: 'Claims', value: (row: any) => row.claims?.length ?? 0 }]} /></PortalShell>; }
