import { useEffect, useRef } from "react";
import { BADGE, LABEL, CATEGORY_LABEL, PRIORITY_STYLE } from "../constants";

export default function ItemCard({ item, active, onSelect }) {
  const ref = useRef(null);

  // When this item is selected from the original text, bring the card into view
  useEffect(() => {
    if (active) ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [active]);

  return (
    <li ref={ref}>
      <button
        type="button"
        onClick={() => onSelect(active ? null : item.id)}
        aria-pressed={active}
        className={`w-full rounded-lg border p-3 text-left transition hover:bg-slate-50 ${
          active ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"
        }`}
      >
        <span className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[item.label]}`}>
            {LABEL[item.label]}
          </span>
          <span className="text-xs text-slate-500">{CATEGORY_LABEL[item.category]}</span>
          <span className={`ml-auto rounded px-1.5 py-0.5 text-xs font-medium ${PRIORITY_STYLE[item.priority]}`}>
            {item.priority} priority
          </span>
        </span>

        <span className="mt-2 block text-sm font-medium text-slate-900">{item.text}</span>

        {item.quote ? (
          <span className="mt-2 block border-l-4 border-slate-300 pl-3 text-sm italic text-slate-600">
            "{item.quote}"
          </span>
        ) : (
          <span className="mt-2 block text-xs text-slate-500">
            Not mentioned in the request.
          </span>
        )}

        {item.note && (
          <span className="mt-2 block text-xs text-amber-700">Note: {item.note}</span>
        )}
      </button>
    </li>
  );
}