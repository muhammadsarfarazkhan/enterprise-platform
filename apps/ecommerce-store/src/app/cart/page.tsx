import { StoreShell } from '../../components/store-shell';
import { ApiPanel } from '../../components/api-panel';
export default function Page() { return <StoreShell><h1 className="mb-6 text-3xl font-bold">Cart</h1><ApiPanel title="Cart Items" endpoint="/orders/cart" columns={[{ label: 'Product', value: (row: any) => row.product?.name }, { label: 'Qty', value: (row: any) => row.quantity }, { label: 'Price', value: (row: any) => `$${row.product?.price}` }]} /></StoreShell>; }
