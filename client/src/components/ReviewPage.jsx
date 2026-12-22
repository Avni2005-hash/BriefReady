import { useState } from "react";
import OriginalText from "./OriginalText";

const BADGE = {
  confirmed: "bg-green-100 text-green-800",
  unclear: "bg-amber-100 text-amber-800",
  missing: "bg-red-100 text-red-800",
};
const LABEL = { confirmed: "Confirmed", unclear: "Unclear", missing: "Missing" };

export default function ReviewPage({ original, analysis, onBack }) {
  const [activeId, setActiveId] = useState(null);
  const { items, vagueTerms } = analysis;

  const count = (label) => items.filter((i) => i.label === label).length;

  function select(id) {
    setActiveId(id);
    if (id != null) {
      document
        .querySelector(`[data-first~="${id}"]`)
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-indigo-700">BriefReady</h1>
          <p className="text-sm text-slate-600">Review of the client's request</p>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Analyse another request
        </button>
      </header>

      <div className="mb-5 flex flex-wrap gap-2 text-sm font-semibold">
        {["confirmed", "unclear", "missing"].map((l) => (
          <span key={l} className={`rounded-full px-3 py-1 ${BADGE[l]}`}>
            {count(l)} {LABEL[l]}
          </span>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: original wording */}
        <section className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4">
          <h2 className="text-lg font-semibold text-slate-900">Original request</h2>

          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
            <span><span className="rounded bg-green-100 px-1.5 py-0.5">Confirmed</span></span>
            <span><span className="rounded bg-amber-100 px-1.5 py-0.5">Unclear</span></span>
            <span>
              <span className="rounded bg-amber-200 px-1.5 py-0.5 underline decoration-wavy decoration-amber-600 underline-offset-4">
                Vague term
              </span>
            </span>
          </div>

          <div className="mt-4 rounded-lg bg-slate-50 p-4">
            <OriginalText
              original={original}
              items={items}
              vagueTerms={vagueTerms}
              activeId={activeId}
              onSelect={select}
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Click a highlighted phrase to see its item. Missing items have no
            highlight, because the request does not mention them.
          </p>
        </section>

        {/* Right: analysis (temporary list, replaced by cards in Step 4) */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Requirements found</h2>
          <ul className="mt-3 space-y-2">
            {items.map((it) => (
              <li key={it.id}>
                <button
                  type="button"
                  onClick={() => select(activeId === it.id ? null : it.id)}
                  className={`w-full rounded-lg border p-3 text-left hover:bg-slate-50 ${
                    activeId === it.id ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"
                  }`}
                >
                  <span className={`mr-2 rounded-full px-2 py-0.5 text-xs font-semibold ${BADGE[it.label]}`}>
                    {LABEL[it.label]}
                  </span>
                  <span className="text-sm text-slate-900">{it.text}</span>
                  {it.quote && (
                    <span className="mt-1 block text-xs italic text-slate-500">"{it.quote}"</span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}