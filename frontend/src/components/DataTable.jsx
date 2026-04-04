function DataTable({ columns, rows, emptyText = "No records available." }) {
  if (!rows.length) {
    return <div className="subtle-card p-8 text-center text-sm text-slate-400">{emptyText}</div>;
  }

  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10">
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white/5 text-left">
          <thead className="bg-white/5 text-xs uppercase tracking-[0.25em] text-slate-400">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-5 py-4 font-semibold">
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row.id ?? index} className="border-t border-white/10 text-sm text-slate-200">
                {columns.map((column) => (
                  <td key={column.key} className="px-5 py-4 align-top">
                    {column.render ? column.render(row) : row[column.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
