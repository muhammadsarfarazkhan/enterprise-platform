import { Button } from '@enterprise/ui';
import { PortalShell } from '../components/portal-shell';
import { MetricGrid } from '../components/metric-grid';

export default function Page() {
  return <PortalShell><section className="rounded-2xl bg-slate-950 p-8 text-white"><p className="text-sm uppercase tracking-widest text-slate-300">Customer Portal</p><h1 className="mt-3 text-4xl font-bold">Service, Warranty, Payments</h1><p className="mt-3 max-w-2xl text-slate-300">Book service, track technician updates, download warranties, submit claims, and view invoices.</p><div className="mt-5"><Button variant="secondary">Request Service</Button></div></section><div className="mt-6"><MetricGrid /></div></PortalShell>;
}
