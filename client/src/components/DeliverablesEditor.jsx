import AutoTextarea from "./AutoTextarea";
import { uid } from "../brief";

export default function DeliverablesEditor({ brief, setBrief }) {
  const list = brief.deliverables;
  const ticked = list.filter((d) => d.done).length;

  const update = (id, patch) =>
    setBrief((b) => ({
      ...b,
      deliverables: b.deliverables.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));

  const remove = (id) =>
    setBrief((b) => ({ ...b, deliverables: b.deliverables.filter((d) => d.id !== id) }));

  const add = () =>
    setBrief((b) => ({
      ...b,
      deliverables: [...b.deliverables, { id: uid(), text: "", done: false, sourceItemId: null }],
    }));

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">Deliverables checklist</h2>
        {list.length > 0 && (
          <span className="text-sm text-slate-500">
            {ticked} of {list.length} ticked
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-600">
        Built only from requirements the client stated clearly. Tick items off as
        you deliver them, and add more once the client answers your questions.
      </p>

      {list.length === 0 && (
        <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          Nothing in the request was clear enough to list as a deliverable yet.
          Add items here after the client answers.
        </p>
      )}

      <ul className="mt-3 space-y-2">
        {list.map((d, i) => (
          <li
            key={d.id}
            className="grid grid-cols-[1.75rem_1fr_1.75rem] items-start gap-3 rounded-lg border border-slate-200 p-3"
          >
            <span className="flex h-7 items-center justify-center">
              <input
                type="checkbox"
                checked={d.done}
                onChange={(e) => update(d.id, { done: e.target.checked })}
                aria-label={`Mark deliverable ${i + 1} as done`}
                className="h-4 w-4 cursor-pointer accent-indigo-600"
              />
            </span>

            <AutoTextarea
              value={d.text}
              onChange={(text) => update(d.id, { text })}
              placeholder="Describe the deliverable"
              textClass={d.done ? "text-slate-400 line-through" : "text-slate-900"}
              label={`Deliverable ${i + 1}`}
            />

            <button
              type="button"
              onClick={() => remove(d.id)}
              aria-label={`Remove deliverable ${i + 1}`}
              className="flex h-7 w-7 items-center justify-center rounded text-lg text-slate-500 hover:bg-slate-100 hover:text-red-600"
            >
              ×
            </button>
          </li>
        ))}
      </ul>

      <button
        type="button"
        onClick={add}
        className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
      >
        + Add a deliverable
      </button>
    </section>
  );
}