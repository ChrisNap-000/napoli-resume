import type { SchemaColumn } from "@/db/queries";

// Columns and links come from the database. Only the placement is by hand; a table
// missing from this list goes to the end.
const GRID: Record<string, [column: number, row: number]> = {
  organizations: [0, 0], roles: [1, 0], achievements: [2, 0],
  skills: [0, 1], role_skills: [1, 1], projects: [2, 1], project_skills: [1, 2],
  profile: [0, 2], contact_links: [2, 2], highlights: [1, 3], certifications: [0, 3],
};
const W = 240, GAP_X = 66, GAP_Y = 44, HEAD = 32, LINE = 22, PAD = 10;

export function SchemaDiagram({ columns }: { columns: SchemaColumn[] }) {
  const names = [...new Set(columns.map((c) => c.table_name))];
  const tables = names.map((name, i) => {
    const cols = columns.filter((c) => c.table_name === name);
    const [col, row] = GRID[name] ?? [i % 3, 3 + Math.floor(i / 3)];
    return { name, cols, col, row, height: HEAD + cols.length * LINE + PAD };
  });
  const rowCount = Math.max(0, ...tables.map((t) => t.row)) + 1;
  const rowTop = [0];
  for (let r = 0; r < rowCount; r++) {
    rowTop.push(rowTop[r] + Math.max(0, ...tables.filter((t) => t.row === r).map((t) => t.height)) + GAP_Y);
  }
  const placed = new Map(tables.map((t) => [t.name, { ...t, x: 1 + t.col * (W + GAP_X), y: 1 + rowTop[t.row] }]));
  const width = 3 * W + 2 * GAP_X + 2;
  const height = rowTop[rowCount] - GAP_Y + 2;

  const links = [...placed.values()].flatMap((from) =>
    from.cols.flatMap((c, i) => {
      const to = c.references_table ? placed.get(c.references_table) : undefined;
      if (!to) return [];
      const y1 = from.y + HEAD + i * LINE + LINE / 2;
      const y2 = to.y + HEAD + LINE / 2; // the id column is first
      const goesLeft = to.x < from.x;
      const same = to.x === from.x;
      const x1 = goesLeft ? from.x : from.x + W;
      const x2 = goesLeft || same ? to.x + W : to.x;
      const bend = same ? x1 + GAP_X / 3 : (x1 + x2) / 2;
      return [{ key: `${from.name}.${c.column_name}`, d: `M${x1} ${y1}H${bend}V${y2}H${x2}`, x2, y2 }];
    }),
  );

  return (
    <div tabIndex={0} role="region" aria-label="Schema diagram, scrolls sideways" className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img"
        aria-label={`Diagram of ${names.length} tables: ${names.join(", ")}. The table below lists every column.`}
        className="max-w-none font-mono text-[12px]">
        {links.map((l) => (
          <g key={l.key}>
            <path d={l.d} fill="none" stroke="var(--muted)" strokeWidth={1.25} />
            <circle cx={l.x2} cy={l.y2} r={3.5} fill="var(--accent)" />
          </g>
        ))}
        {[...placed.values()].map((t) => (
          <g key={t.name} transform={`translate(${t.x} ${t.y})`}>
            <rect width={W} height={t.height} rx={10} fill="var(--sunken)" stroke="var(--line)" />
            <text x={12} y={21} fontWeight={500} fontSize={14} fill="var(--accent)">{t.name}</text>
            {t.cols.map((c, i) => (
              <g key={c.column_name} transform={`translate(0 ${HEAD + i * LINE + 15})`}>
                <text x={12} fill="var(--ink)" fontWeight={c.is_primary ? 500 : 400}>{c.column_name}</text>
                <text x={W - 12} textAnchor="end" fill="var(--muted)">
                  {c.data_type}{c.is_primary ? " PK" : ""}{c.references_table ? " FK" : ""}
                </text>
              </g>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}
