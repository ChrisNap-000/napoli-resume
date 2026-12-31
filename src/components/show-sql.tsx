import { SqlDialog } from "@/components/sql-dialog";
import type { NamedQuery } from "@/db/queries";

const KEYWORDS =
  /(--[^\n]*|'[^']*')|\b(CREATE|REPLACE|VIEW|WITH|AS|SELECT|UNION|ALL|FROM|WHERE|AND|OR|NOT|IN|ANY|IS|NULL|JOIN|LEFT|CROSS|LATERAL|ON|GROUP|ORDER|BY|DESC|NULLS|FIRST|LIMIT|FILTER|EXPLAIN|COSTS|OFF|true|false)\b/g;

/** Mutes comments and strings, and emphasizes keywords. Text in, React nodes out. */
function highlight(sql: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const m of sql.matchAll(KEYWORDS)) {
    out.push(sql.slice(last, m.index));
    out.push(
      m[1] ? <span key={m.index} className="text-muted">{m[1]}</span>
           : <span key={m.index} className="font-medium text-accent">{m[2]}</span>,
    );
    last = m.index + m[0].length;
  }
  out.push(sql.slice(last));
  return out;
}

export function SqlCode({ label, sql }: { label: string; sql: string }) {
  return (
    <pre tabIndex={0} aria-label={label} className="overflow-x-auto rounded-xl bg-sunken p-4 font-mono text-[13px] leading-relaxed">
      <code>{highlight(sql)}</code>
    </pre>
  );
}

const cell = (value: unknown) =>
  value === null || value === undefined ? "NULL" : Array.isArray(value) ? `{${value.join(", ")}}` : String(value);

const MAX_ROWS = 10;

type Props = {
  query: NamedQuery<unknown>;
  rows: object[];
  params?: string[];
  note?: string;
};

/** A button that opens the query and its result. */
export function ShowSql(props: Props) {
  return <SqlDialog title={props.query.title}><SqlPanel {...props} /></SqlDialog>;
}

export function SqlPanel({ query, rows, params, note }: Props) {
  const columns = rows.length ? Object.keys(rows[0]) : [];
  const shown = rows.slice(0, MAX_ROWS);
  return (
    <>
      {note && <p className="mb-3 max-w-[65ch] text-sm text-muted">{note}</p>}
      <SqlCode label={`${query.title} SQL`} sql={query.sql} />
      {params?.map((p, i) => (
        <p key={i} className="mt-2 font-mono text-[13px]">${i + 1} = {JSON.stringify(p)}</p>
      ))}
      <p className="mt-4 text-sm text-muted">
        {rows.length === 0 ? "No rows." : rows.length > MAX_ROWS
          ? `First ${MAX_ROWS} of ${rows.length} rows` : `${rows.length} ${rows.length === 1 ? "row" : "rows"}`}
      </p>
      {rows.length > 0 && (
        <div tabIndex={0} role="region" aria-label={`${query.title} result`} className="mt-2 overflow-x-auto">
          <table className="w-full text-left font-mono text-[13px]">
            <thead>
              <tr>{columns.map((c) => <th key={c} scope="col" className="border-b border-line py-1.5 pr-5 font-medium">{c}</th>)}</tr>
            </thead>
            <tbody>
              {shown.map((row, i) => (
                <tr key={i} className="align-top">
                  {columns.map((c) => (
                    <td key={c} className="max-w-md min-w-24 whitespace-pre-wrap border-b border-line py-1.5 pr-5">
                      {cell((row as Record<string, unknown>)[c])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
