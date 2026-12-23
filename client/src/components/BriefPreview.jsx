import { visibleLines, countOpen } from "../brief";

// One line of the final brief: either a bullet, or a "To be confirmed" tag
function Line({ tbc, text }) {
  return (
    <li className="flex items-start gap-2 text-sm leading-7 text-slate-900">
      {tbc ? (
        <span className="mt-1 shrink-0 rounded bg-amber-100 px-1.5 text-xs font-semibold leading-5 text-amber-900">
          To be confirmed
        </span>
      ) : (
        <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
      )}
      <span>{text.trim()}</span>
    </li>
  );
}

export default function BriefPreview({ brief, onEdit }) {
  const open = countOpen(brief);
  const overview = visibleLines([brief.overview]);
  const deliverables = brief.deliverables.filter((d) => d.text.trim());
  const questions = brief.questions.filter((q) => q.text.trim());
  const sections = brief.sections
    .map((s) => ({ ...s, shown: visibleLines(s.lines) }))
    .filter((s) => s.shown.length > 0);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-slate-600">
          This is your brief as it will be shared. It updates as you edit.
        </p>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Edit brief
        </button>
      </div>

      <article className="mt-5 rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">{brief.title || "Project brief"}</h1>

        <p
          className={`mt-3 inline-block rounded-full px-3 py-1 text-sm font-semibold ${
            open ? "bg-amber-100 text-amber-900" : "bg-green-100 text-green-900"
          }`}
        >
          {open
            ? `${open} ${open === 1 ? "point" : "points"} still to be confirmed`
            : "Everything is confirmed"}
        </p>

        {overview.length > 0 && (
          <section className="mt-6">
            <h2 className="border-b border-slate-200 pb-1 text-lg font-semibold text-slate-900">
              Project overview
            </h2>
            <ul className="mt-2">
              <Line tbc={overview[0].tbc} text={overview[0].text} />
            </ul>
          </section>
        )}

        {sections.map((s) => (
          <section key={s.key} className="mt-6">
            <h2 className="border-b border-slate-200 pb-1 text-lg font-semibold text-slate-900">
              {s.title}
            </h2>
            <ul className="mt-2 space-y-1">
              {s.shown.map((l) => (
                <Line key={l.id} tbc={l.tbc} text={l.text} />
              ))}
            </ul>
          </section>
        ))}
                {deliverables.length > 0 && (
          <section className="mt-6">
            <h2 className="border-b border-slate-200 pb-1 text-lg font-semibold text-slate-900">
              Deliverables checklist
            </h2>
            <ul className="mt-2 space-y-1">
              {deliverables.map((d) => (
                <li key={d.id} className="flex items-start gap-2 text-sm leading-7 text-slate-900">
                  <span
                    aria-label={d.done ? "Done" : "Not done"}
                    className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-400 text-xs leading-none text-green-700"
                  >
                    {d.done ? "\u2713" : ""}
                  </span>
                  <span className={d.done ? "text-slate-500 line-through" : ""}>{d.text.trim()}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {questions.length > 0 && (
          <section className="mt-6">
            <h2 className="border-b border-slate-200 pb-1 text-lg font-semibold text-slate-900">
              Questions for the client
            </h2>
            <ol className="mt-2 list-decimal space-y-1 pl-6 text-sm leading-7 text-slate-900">
              {questions.map((q) => (
                <li key={q.id}>{q.text.trim()}</li>
              ))}
            </ol>
          </section>
        )}
      </article>
    </div>
  );
}