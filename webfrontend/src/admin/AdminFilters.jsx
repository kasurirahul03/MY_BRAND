import { useSearchParams } from "react-router-dom";

export function useAdminFilter(rows, matches, fields) {
  const [params, setParams] = useSearchParams();
  const view = params.get("view") || "";
  const query = params.get("q") || "";
  const needle = query.trim().toLowerCase().replace(/^#/, "");
  const filtered = rows.filter(row => (!matches[view] || !Object.hasOwn(matches, view) || matches[view](row))
    && (!needle || fields(row).join(" ").toLowerCase().includes(needle)));
  const pages = Math.max(1, Math.ceil(filtered.length / 25));
  const page = Math.min(pages, Math.max(1, parseInt(params.get("page"), 10) || 1));
  function set(key, value) {
    const next = new URLSearchParams(params);
    if (key !== "page") next.delete("page");
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  return { all: filtered, rows: filtered.slice((page-1)*25, page*25), count: filtered.length,
    view, query, page, pages, set, clear: () => setParams({}, { replace: true }) };
}

export default function AdminFilters({ filter: f, options = {}, hint }) {
  return <div className="flex flex-wrap gap-3 items-center mb-5 text-sm">
    <input type="search" aria-label={hint} placeholder={hint} value={f.query}
      onChange={e=>f.set("q", e.target.value)} className="bg-white min-w-0 w-full sm:w-72 border border-black/20 p-3"/>
    {Object.keys(options).length > 0 && <select aria-label="Filter results" value={f.view} onChange={e=>f.set("view",e.target.value)}
      className="p-3 bg-white border border-black/20"><option value="">All</option>
      {Object.entries(options).map(([key,v])=><option key={key} value={key}>{v}</option>)}</select>}
    <span aria-live="polite">{f.count} results</span>
    {(f.query || f.view) && <button onClick={f.clear} className="underline">Clear</button>}
    {f.pages > 1 && <div className="flex items-center gap-3">
      <button className="p-2 border disabled:opacity-40" disabled={f.page===1} onClick={()=>f.set("page", f.page-1)}>Prev</button>
      {f.page} / {f.pages}
      <button className="p-2 border disabled:opacity-40" disabled={f.page===f.pages} onClick={()=>f.set("page", f.page+1)}>Next</button>
    </div>}
  </div>;
}
