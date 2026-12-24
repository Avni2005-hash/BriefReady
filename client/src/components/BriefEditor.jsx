import { uid, countOpen, undoAnswer } from "../brief";
import AutoTextarea from "./AutoTextarea";
import QuestionsEditor from "./QuestionsEditor";

const TAG = {
  answer: { label: "Added by you", cls: "bg-indigo-100 text-indigo-800" },
  suggestion: { label: "Proposed", cls: "bg-sky-100 text-sky-800" },
};

export default function BriefEditor({ brief, setBrief, onReset }) {
  const open = countOpen(brief);

  const setTitle = (title) => setBrief((b) => ({ ...b, title }));

  const updateReq = (id, patch) =>
    setBrief((b) => ({
      ...b,
      requirements: b.requirements.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));

  // Editing a proposed line makes it the team's own wording
  const editText = (r, text) =>
    updateReq(r.id, { text, origin: r.origin === "suggestion" ? "answer" : r.origin });

  const removeReq = (id) =>
    setBrief((b) => ({ ...b, requirements: b.requirements.filter((r) => r.id !== id) }));

  const addReq = () =>
    setBrief((b) => ({
      ...b,
      requirements: [...b.requirements, { id: uid(), text: "", done: false, origin: "answer" }],
    }));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <label htmlFor="brief-title" className="text-xs font-semibold uppercase text-slate-500">
              Brief title
            </label>
            <input
              id="brief-title"
              value={brief.title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xl font-bold text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
          </div>
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Reset to draft
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-600">
          The overview holds only what the client said, plus the answers you add. Anything
          still open is listed under <strong>To be confirmed</strong>.
        </p>

        <p
          className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
            open ? "bg-amber-100 text-amber-900" : "bg-green-100 text-green-900"
          }`}
        >
          {open
            ? `${open} ${open === 1 ? "point" : "points"} still to be confirmed`
            : "Everything is confirmed"}
        </p>
      </div>

      <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Project overview and deliverables</h2>
        <p className="mt-1 text-sm text-slate-600">
          Everything here is confirmed. Each line is also a deliverable: tick it when it is
          delivered. A <span className="rounded bg-sky-100 px-1 font-semibold text-sky-800">Proposed</span>{" "}
          tag marks a suggestion you accepted, so agree it with the client before work starts.
        </p>

        {brief.requirements.length === 0 && (
          <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            Nothing was clear enough to confirm yet. Answer the questions below and your
            answers will appear here.
          </p>
        )}

        <ul className="mt-3 space-y-2">
          {brief.requirements.map((r, i) => (
            <li
              key={r.id}
              className="grid grid-cols-[1.75rem_1fr_1.75rem] items-start gap-3 rounded-lg border-l-4 border-green-500 bg-green-50 p-3"
            >
              <span className="flex h-7 items-center justify-center">
                <input
                  type="checkbox"
                  checked={r.done}
                  onChange={(e) => updateReq(r.id, { done: e.target.checked })}
                  aria-label={`Mark line ${i + 1} as delivered`}
                  className="h-4 w-4 cursor-pointer accent-indigo-600"
                />
              </span>

              <div className="min-w-0">
                <AutoTextarea
                  value={r.text}
                  onChange={(text) => editText(r, text)}
                  placeholder="Write a requirement"
                  textClass={r.done ? "text-slate-400 line-through" : "text-slate-900"}
                  label={`Requirement ${i + 1}`}
                />
                {r.origin !== "request" && (
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span className={`rounded px-1.5 py-0.5 font-semibold ${TAG[r.origin].cls}`}>
                      {TAG[r.origin].label}
                    </span>
                    {r.fromQuestion && (
                      <button
                        type="button"
                        onClick={() => setBrief((b) => undoAnswer(b, r.id))}
                        className="text-slate-500 underline hover:text-indigo-700"
                      >
                        Move back to questions
                      </button>
                    )}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => removeReq(r.id)}
                aria-label={`Remove line ${i + 1}`}
                className="flex h-7 w-7 items-center justify-center rounded text-lg text-slate-500 hover:bg-white hover:text-red-600"
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={addReq}
          className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
        >
          + Add a line
        </button>
      </section>

      <QuestionsEditor brief={brief} setBrief={setBrief} />
    </div>
  );
}