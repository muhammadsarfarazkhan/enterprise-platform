import { Button } from '@enterprise/ui';
import { Activity, CalendarDays, ShieldCheck } from 'lucide-react';
import { AdminShell } from '../components/admin-shell';
import { MetricGrid } from '../components/metric-grid';

export default function Page() {
  return (
    <AdminShell>
      <section className="rounded-2xl bg-slate-950 p-8 text-white">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-sm uppercase tracking-widest text-slate-300">Enterprise SaaS Platform</p>
            <h1 className="mt-3 text-4xl font-bold">Operations Command Center</h1>
            <p className="mt-3 max-w-2xl text-slate-300">Live revenue, bookings, jobs, dealer, customer, warranty, inventory, and order metrics.</p>
          </div>
          <Button variant="secondary">Open Reports</Button>
        </div>
      </section>
      <div className="mt-6"><MetricGrid endpoint="/reports/dashboard" /></div>
      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border bg-white p-5"><CalendarDays /><h2 className="mt-3 font-semibold">Booking Workflow</h2><p className="text-sm text-slate-500">Create, schedule, assign, reschedule, cancel, and track event history.</p></div>
        <div className="rounded-xl border bg-white p-5"><Activity /><h2 className="mt-3 font-semibold">Operational Monitoring</h2><p className="text-sm text-slate-500">Monitor inventory movements, low stock, orders, commissions, and job progress.</p></div>
        <div className="rounded-xl border bg-white p-5"><ShieldCheck /><h2 className="mt-3 font-semibold">Warranty Claims</h2><p className="text-sm text-slate-500">Completed jobs generate warranties and customers can submit claims.</p></div>
      </section>
    </AdminShell>
  );
}
