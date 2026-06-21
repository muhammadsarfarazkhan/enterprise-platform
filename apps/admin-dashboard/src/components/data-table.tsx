export function DataTable({ title, columns, rows }: { title: string; columns: string[]; rows: string[][] }) {
  return (
    <section className="rounded-2xl border bg-white shadow-sm">
      <div className="border-b p-5"><h2 className="font-semibold">{title}</h2></div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-500"><tr>{columns.map((column) => <th key={column} className="px-5 py-3 font-medium">{column}</th>)}</tr></thead>
          <tbody>{rows.map((row, index) => <tr key={index} className="border-t">{row.map((cell, i) => <td key={i} className="px-5 py-3">{cell}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}
