import { useEffect, useState } from "react";
import ItemCard from "./ItemCard";
import { LABEL, BADGE, GROUP_HELP, SEVERITY_STYLE, PRIORITY_STYLE, PRIORITY_HELP } from "../constants";

const FILTERS = ["all", "confirmed", "unclear", "missing"];
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };

export default function ItemsPanel({ items, vagueTerms, risks, activeId, onSelect }) {
  const [filter, setFilter] = useState("all");

  // If an item is selected from the text but hidden by the filter, show everything
  useEffect(() => {
    if (activeId == null) return;
    const selected = items.find((i) => i.id === activeId);
    if (selected && filter !== "all" && selected.label !== filter) setFilter("all");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId]);

  const count = (label) => items.filter((i) => i.label === label).length;

  const groups = ["confirmed", "unclear", "missing"]
    .filter((label) => filter === "all" || filter === label)
    .map((label) => ({
      label,
      list: items
        .filter((i) => i.label === label)
        .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]),
    }))
    .filter((g) => g.list.length > 0);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">Requirements found</h2>

      {/* Filter tabs */}
      <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Filter requirements">
        {FILTERS.map((f) => {
          const selected = filter === f;
          const total = f === "all" ? items.length : count(f);
          return (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1 text-sm font-medium ${
                selected
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {f === "all" ? "All" : LABEL[f]} ({total})
            </button>
          );
        })}
      </div>
              {/* What priority means */}
      <div className="mt-4 rounded-lg bg-slate-50 p-3">
        <p className="text-xs font-semibold text-slate-700">
          What does priority mean?
        </p>
        <p className="mt-1 text-xs text-slate-600">
          Priority shows how much a point affects the project's scope, cost or
          timeline. It is not how urgent the client says it is.
        </p>
                <ul className="mt-2 space-y-2">
          {["high", "medium", "low"].map((p) => (
            <li
              key={p}
              className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-xs text-slate-700"
            >
              <span
                className={`w-fit rounded px-1.5 py-0.5 font-medium leading-none ${PRIORITY_STYLE[p]}`}
              >
                {p} priority
              </span>
              <span className="leading-snug">{PRIORITY_HELP[p]}</span>
            </li>
          ))}
        </ul>
      </div>
      {/* Grouped cards */}
      {groups.length === 0 ? (
        <p className="mt-4 text-sm text-slate-500">No items in this group.</p>
      ) : (
        groups.map((g) => (
          <div key={g.label} className="mt-5">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <span className={`rounded-full px-2 py-0.5 text-xs ${BADGE[g.label]}`}>
                {LABEL[g.label]}
              </span>
              <span>{g.list.length}</span>
            </h3>
            <p className="mt-1 text-xs text-slate-500">{GROUP_HELP[g.label]}</p>
            <ul className="mt-2 space-y-2">
              {g.list.map((it) => (
                <ItemCard key={it.id} item={it} active={activeId === it.id} onSelect={onSelect} />
              ))}
            </ul>
          </div>
        ))
      )}

      {/* Vague terms */}
      <div className="mt-7 border-t border-slate-200 pt-5">
        <h3 className="text-sm font-semibold text-slate-900">
          Vague terms ({vagueTerms.length})
        </h3>
        <p className="mt-1 text-xs text-slate-500">
          Words that sound clear but can mean different things to different people.
        </p>
        {vagueTerms.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No vague terms found.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {vagueTerms.map((v, i) => (
              <li key={i} className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm">
                <span className="font-semibold text-amber-900">"{v.quote}"</span>
                <span className="ml-2 text-xs text-amber-700">
                  {v.source === "rule" ? "found by word list" : "found by AI"}
                </span>
                <span className="mt-1 block text-slate-700">{v.why}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Risks */}
      <div className="mt-7 border-t border-slate-200 pt-5">
        <h3 className="text-sm font-semibold text-slate-900">Risks ({risks.length})</h3>
        {risks.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No risks identified from this request.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {risks.map((r, i) => (
              <li key={i} className={`rounded-lg border p-3 text-sm ${SEVERITY_STYLE[r.severity]}`}>
                <span className="mr-2 text-xs font-semibold uppercase">{r.severity}</span>
                {r.text}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}