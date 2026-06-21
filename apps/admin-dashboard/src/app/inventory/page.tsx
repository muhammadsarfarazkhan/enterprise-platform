import { AdminShell } from '../../components/admin-shell';
import { ApiPanel } from '../../components/api-panel';

export default function Page() {
  return (
    <AdminShell>
      <div className="mb-6 flex items-center justify-between">
        <div><p className="text-sm uppercase tracking-widest text-slate-500">Admin</p><h1 className="text-3xl font-bold">Inventory Management</h1></div>
        <button className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-medium text-white">Primary Action</button>
      </div>
      <ApiPanel title="Inventory Management" endpoint="/inventory" columns={[{ label: 'SKU', value: (row: any) => row.sku }, { label: 'Product', value: (row: any) => row.name }, { label: 'Price', value: (row: any) => `$${row.price}` }, { label: 'Stock', value: (row: any) => (row.stock ?? []).reduce((sum: number, item: any) => sum + item.quantity, 0) }]} />
    </AdminShell>
  );
}
