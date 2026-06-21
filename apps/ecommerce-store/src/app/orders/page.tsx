import { StoreShell } from '../../components/store-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <StoreShell><h1 className="mb-6 text-3xl font-bold">Orders</h1><ApiPanel title="Orders" endpoint="/orders" columns={[{ label: 'Order', value: (row: any) => row.number }, { label: 'Status', value: (row: any) => row.status }, { label: 'Total', value: (row: any) => `$${row.total}` }]} /></StoreShell>; }
