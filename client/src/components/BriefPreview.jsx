import { useState } from "react";
import { copyText } from "../clipboard";
import { downloadTextFile, fileSlug } from "../download";
import { visibleLines, countOpen, briefToMarkdown, currentOverview } from "../brief";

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

const H2 = "border-b border-slate-200 pb-1 text-lg font-semibold text-slate-900";

export default function BriefPreview({ brief, original, onEdit }) {
  const [message, setMessage] = useState("");

  const open = countOpen(brief);
  const overview = visibleLines([currentOverview(brief)]);
  const deliverables = brief.deliverables.filter((d) => d.text.trim());
  const questions = brief.questions.filter((q) => q.text.trim());
  const sections = brief.sections
    .map((s) => ({ ...s, shown: visibleLines(s.lines) }))
    .filter((s) => s.shown.length > 0);

  function say(text) {
    setMessage(text);
    setTimeout(() => setMessage(""), 3500);
  }

  async function handleCopy() {
    const ok = await copyText(briefToMarkdown(brief, original));
    say(ok ? "Brief copied. Paste it into your email or chat." : "Copy failed. Try the download button instead.");
  }

  function handleDownload() {
    downloadTextFile(`${fileSlug(brief.title)}.md`, briefToMarkdown(brief, original));
    say("Downloaded as a Markdown file.");
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Toolbar: not printed */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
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

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Copy brief
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Download .md
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Print / Save as PDF
          </button>
        </div>

        <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-green-700">
          {message}
        </p>
        <p className="text-xs text-slate-500">
          In the print window, choose "Save as PDF" as the printer to get a PDF file.
        </p>
      </div>

      {/* The document itself: this is what gets printed */}
      <article className="mt-5 rounded-xl border border-slate-200 bg-white p-8 shadow-sm print:mt-0 print:rounded-none print:border-0 print:p-0 print:shadow-none">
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
          <section className="mt-6 break-inside-avoid">
            <h2 className={H2}>Project overview</h2>
            <ul className="mt-2">
              <Line tbc={overview[0].tbc} text={overview[0].text} />
            </ul>
          </section>
        )}

        {sections.map((s) => (
          <section key={s.key} className="mt-6 break-inside-avoid">
            <h2 className={H2}>{s.title}</h2>
            <ul className="mt-2 space-y-1">
              {s.shown.map((l) => (
                <Line key={l.id} tbc={l.tbc} text={l.text} />
              ))}
            </ul>
          </section>
        ))}

        {deliverables.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <h2 className={H2}>Deliverables checklist</h2>
            <ul className="mt-2 space-y-1">
              {deliverables.map((d) => (
                <li key={d.id} className="flex items-start gap-2 text-sm leading-7 text-slate-900">
                  <span
                    role="img"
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
          <section className="mt-6 break-inside-avoid">
            <h2 className={H2}>Questions for the client</h2>
            <ol className="mt-2 list-decimal space-y-1 pl-6 text-sm leading-7 text-slate-900">
              {questions.map((q) => (
                <li key={q.id}>{q.text.trim()}</li>
              ))}
            </ol>
          </section>
        )}

        {original?.trim() && (
          <section className="mt-6 break-inside-avoid">
            <h2 className={H2}>Original client request</h2>
            <blockquote className="mt-2 whitespace-pre-wrap break-words border-l-4 border-slate-300 pl-4 text-sm italic leading-7 text-slate-600">
              {original.trim()}
            </blockquote>
          </section>
        )}

        <p className="mt-8 border-t border-slate-200 pt-3 text-xs text-slate-500">
          Draft prepared with BriefReady from the client's request. Items marked
          To be confirmed have not been agreed.
        </p>
      </article>
    </div>
  );
}