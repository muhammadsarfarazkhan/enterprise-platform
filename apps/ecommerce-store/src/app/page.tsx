import { StoreShell } from '../components/store-shell';
import { ProductGrid } from '../components/product-grid';

export default function Page() {
  return <StoreShell><section className="mb-6 rounded-2xl bg-slate-950 p-8 text-white"><p className="text-sm uppercase tracking-widest text-slate-300">eCommerce Store</p><h1 className="mt-3 text-4xl font-bold">Products & Spare Parts</h1><p className="mt-3 max-w-2xl text-slate-300">Live product catalog connected to inventory, cart, checkout, and order management.</p></section><ProductGrid /></StoreShell>;
}
