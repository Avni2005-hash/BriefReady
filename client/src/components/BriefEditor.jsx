import { uid, countOpen, currentOverview } from "../brief";
import AutoTextarea from "./AutoTextarea";
// One line of the brief: status chip, editable text, remove button
function LineRow({ tbc, onToggle, value, onChange, onRemove, placeholder }) {
  return (
    <li
      className={`grid grid-cols-[7.5rem_1fr_1.75rem] items-start gap-3 rounded-lg border-l-4 p-3 ${
        tbc ? "border-amber-400 bg-amber-50" : "border-green-500 bg-green-50"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        title="Click to switch between Confirmed and To be confirmed"
        className={`flex h-7 items-center justify-center rounded-full px-2 text-xs font-semibold ${
          tbc
            ? "bg-amber-200 text-amber-900 hover:bg-amber-300"
            : "bg-green-200 text-green-900 hover:bg-green-300"
        }`}
      >
        {tbc ? "To be confirmed" : "Confirmed"}
      </button>

      <AutoTextarea value={value} onChange={onChange} placeholder={placeholder} />

      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove this line"
          className="flex h-7 w-7 items-center justify-center rounded text-lg text-slate-500 hover:bg-white hover:text-red-600"
        >
          ×
        </button>
      ) : (
        <span />
      )}
    </li>
  );
}

export default function BriefEditor({ brief, setBrief, onReset }) {
  const open = countOpen(brief);

  const setTitle = (title) => setBrief((b) => ({ ...b, title }));
  const overview = currentOverview(brief);

  // Any manual change takes the overview off "auto", so your own wording is never overwritten
  const setOverview = (patch) =>
    setBrief((b) => ({ ...b, overview: { ...currentOverview(b), ...patch, auto: false } }));

  const rebuildOverview = () =>
    setBrief((b) => ({ ...b, overview: { text: "", tbc: true, auto: true } }));

  // Typing a real answer into an unresolved line makes it confirmed
  const editText = (key, id, text) =>
    changeSection(key, (lines) =>
      lines.map((l) => {
        if (l.id !== id) return l;
        const answered = l.tbc && text.trim() && text.trim() !== (l.base || "").trim();
        return { ...l, text, tbc: answered ? false : l.tbc };
      })
    );

  const changeSection = (key, fn) =>
    setBrief((b) => ({
      ...b,
      sections: b.sections.map((s) => (s.key === key ? { ...s, lines: fn(s.lines) } : s)),
    }));

  const updateLine = (key, id, patch) =>
    changeSection(key, (lines) => lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  const removeLine = (key, id) =>
    changeSection(key, (lines) => {
      const left = lines.filter((l) => l.id !== id);
      // Never leave a section empty: an empty section would hide a gap
      return left.length ? left : [{ id: uid(), text: "", tbc: true, sourceItemId: null }];
    });

  const addLine = (key) =>
    changeSection(key, (lines) => [...lines, { id: uid(), text: "", tbc: false, sourceItemId: null }]);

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
          This draft uses only what the client said. Everything else is marked{" "}
          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-semibold text-amber-900">
            To be confirmed
          </span>
          . Edit any line, delete it, or click its status to change it once the client answers.
        </p>

        <p
          className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
            open ? "bg-amber-100 text-amber-900" : "bg-green-100 text-green-900"
          }`}
        >
          {open ? `${open} ${open === 1 ? "point" : "points"} still to be confirmed` : "Everything is confirmed"}
        </p>
      </div>

      {/* Overview */}
            <section className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900">Project overview</h2>
          {!overview.auto && (
            <button
              type="button"
              onClick={rebuildOverview}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Rebuild from confirmed lines
            </button>
          )}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {overview.auto
            ? "This updates by itself from your confirmed lines. Edit it to write your own."
            : "You have written this yourself, so it no longer updates by itself."}
        </p>
        <ul className="mt-3">
          <LineRow
            tbc={overview.tbc}
            onToggle={() => setOverview({ tbc: !overview.tbc })}
            value={overview.text}
            onChange={(text) => setOverview({ text, tbc: !text.trim() })}
            placeholder="To be confirmed"
          />
        </ul>
      </section>
      {/* One section per area */}
      {brief.sections.map((s) => (
        <section key={s.key} className="mt-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">{s.title}</h2>
          <ul className="mt-3 space-y-2">
            {s.lines.map((l) => (
              <LineRow
                key={l.id}
                tbc={l.tbc}
                onToggle={() => updateLine(s.key, l.id, { tbc: !l.tbc })}
                value={l.text}
                onChange={(text) => editText(s.key, l.id, text)}
                onRemove={() => removeLine(s.key, l.id)}
                placeholder={l.tbc ? "To be confirmed" : "Write a requirement"}
              />
            ))}
          </ul>
          <button
            type="button"
            onClick={() => addLine(s.key)}
            className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
          >
            + Add a line
          </button>
        </section>
      ))}
    </div>
  );
}