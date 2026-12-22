import { useState } from "react";
import OriginalText from "./OriginalText";
import ItemsPanel from "./ItemsPanel";
import { BADGE, LABEL } from "../constants";

export default function ReviewPage({ original, analysis, onBack }) {
  const [activeId, setActiveId] = useState(null);
  const { items, vagueTerms, risks } = analysis;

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
        <section className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-4">
          <h2 className="text-lg font-semibold text-slate-900">Original request</h2>

          <div className="mt-2 flex flex-wrap gap-3 text-xs text-slate-600">
            <span className="rounded bg-green-100 px-1.5 py-0.5">Confirmed</span>
            <span className="rounded bg-amber-100 px-1.5 py-0.5">Unclear</span>
            <span className="rounded bg-amber-200 px-1.5 py-0.5 underline decoration-wavy decoration-amber-600 underline-offset-4">
              Vague term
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

        <ItemsPanel
          items={items}
          vagueTerms={vagueTerms}
          risks={risks}
          activeId={activeId}
          onSelect={select}
        />
      </div>
    </div>
  );
}