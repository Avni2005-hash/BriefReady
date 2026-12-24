import { useState } from "react";
import { countOpen, briefToMarkdown, overviewLines, deliverableLines } from "../brief";
import { copyText } from "../clipboard";
import { downloadTextFile, fileSlug } from "../download";

const H2 = "border-b border-slate-200 pb-1 text-lg font-semibold text-slate-900";

function Proposed() {
  return (
    <span className="ml-2 rounded bg-sky-100 px-1.5 py-0.5 text-xs font-semibold text-sky-800 no-underline">
      Proposed
    </span>
  );
}

export default function BriefPreview({ brief, original, onEdit }) {
  const [message, setMessage] = useState("");

  const open = countOpen(brief);
  const overview = overviewLines(brief).filter((r) => r.text.trim());
  const deliverables = deliverableLines(brief).filter((r) => r.text.trim());
  const questions = brief.questions.filter((q) => q.text.trim());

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

        <section className="mt-6 break-inside-avoid">
          <h2 className={H2}>Project overview</h2>
          {overview.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">Nothing has been confirmed yet.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {overview.map((r) => (
                <li key={r.id} className="flex items-start gap-2 text-sm leading-7 text-slate-900">
                  <span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  <span>
                    {r.text.trim()}
                    {r.origin === "suggestion" && <Proposed />}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-6 break-inside-avoid">
          <h2 className={H2}>Deliverables checklist</h2>
          {deliverables.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No deliverables have been confirmed yet.</p>
          ) : (
            <ul className="mt-2 space-y-1">
              {deliverables.map((r) => (
                <li key={r.id} className="flex items-start gap-2 text-sm leading-7 text-slate-900">
                  <span
                    role="img"
                    aria-label={r.done ? "Delivered" : "Not delivered"}
                    className="mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border border-slate-400 text-xs leading-none text-green-700"
                  >
                    {r.done ? "\u2713" : ""}
                  </span>
                  <span className={r.done ? "text-slate-500 line-through" : ""}>
                    {r.text.trim()}
                    {r.origin === "suggestion" && <Proposed />}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {questions.length > 0 && (
          <section className="mt-6 break-inside-avoid">
            <h2 className={H2}>To be confirmed</h2>
            <ol className="mt-2 list-decimal space-y-2 pl-6 text-sm leading-7 text-slate-900">
              {questions.map((q) => {
                const suggestion = (q.suggestion || "").trim();
                return (
                  <li key={q.id}>
                    {q.text.trim()}
                    {suggestion && (
                      <span className="block text-xs italic leading-5 text-slate-500">
                        Suggestion: {suggestion}
                      </span>
                    )}
                  </li>
                );
              })}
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
          Draft prepared with BriefReady from the client's request. Points under To be
          confirmed have not been agreed.
        </p>
      </article>
    </div>
  );
}