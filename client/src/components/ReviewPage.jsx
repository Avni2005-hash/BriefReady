import { useEffect, useState } from "react";
import OriginalText from "./OriginalText";
import ItemsPanel from "./ItemsPanel";
import BriefEditor from "./BriefEditor";
import { buildBrief, countOpen, BRIEF_VERSION } from "../brief";
import { BADGE, LABEL } from "../constants";
import BriefPreview from "./BriefPreview";

export default function ReviewPage({ original, analysis, onBack }) {
  const [tab, setTab] = useState("review");
  const [activeId, setActiveId] = useState(null);
    const [brief, setBrief] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("briefready:brief") || "null");
            if (saved && saved.original === original && saved.brief?.v === BRIEF_VERSION) return saved.brief;
    } catch {
      // ignore unreadable saved data
    }
    return buildBrief(analysis);
  });

  // Keep edits when the page is refreshed
  useEffect(() => {
    try {
      sessionStorage.setItem("briefready:brief", JSON.stringify({ original, brief }));
    } catch {
      // storage blocked or full
    }
  }, [original, brief]);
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

  function resetBrief() {
    if (window.confirm("Discard your edits and rebuild the brief from the analysis?")) {
      setBrief(buildBrief(analysis));
    }
  }

    const TABS = [
    { id: "review", label: "Review" },
    { id: "brief", label: `Brief (${countOpen(brief)} to confirm)` },
    { id: "preview", label: "Final brief" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <header className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-indigo-700">BriefReady</h1>
          <p className="text-sm text-slate-600">Review of the client's request</p>
        </div>
        <button
          type="button"
                    onClick={() => {
            if (window.confirm("Leave this review? Your edits will be lost.")) onBack();
          }}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Analyse another request
        </button>
      </header>

      <div className="mb-5 flex flex-wrap gap-2 print:hidden" role="tablist" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold ${
              tab === t.id
                ? "bg-indigo-600 text-white"
                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "review" && (
        <>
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
        </>
      )}

      {tab === "brief" && <BriefEditor brief={brief} setBrief={setBrief} onReset={resetBrief} />}
      {tab === "preview" && (
        <BriefPreview brief={brief} original={original} onEdit={() => setTab("brief")} />
      )}
    </div>
  );
}