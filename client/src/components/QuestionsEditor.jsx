import { useState } from "react";
import AutoTextarea from "./AutoTextarea";
import { uid, sortByPriority, questionsToText, confirmQuestion } from "../brief";
import { copyText } from "../clipboard";
import { PRIORITY_STYLE } from "../constants";

export default function QuestionsEditor({ brief, setBrief }) {
  const list = brief.questions;
  const [note, setNote] = useState("");
  const [withSuggestions, setWithSuggestions] = useState(true);

  const flash = (text) => {
    setNote(text);
    setTimeout(() => setNote(""), 3500);
  };

  const update = (id, patch) =>
    setBrief((b) => ({
      ...b,
      questions: b.questions.map((q) => (q.id === id ? { ...q, ...patch } : q)),
    }));

  const remove = (id) =>
    setBrief((b) => ({ ...b, questions: b.questions.filter((q) => q.id !== id) }));

  const add = () =>
    setBrief((b) => ({
      ...b,
      questions: [
        ...b.questions,
        { id: uid(), text: "", priority: "medium", suggestion: "", answer: "", category: "", topic: "" },
      ],
    }));

  // Is the list already in priority order? Compare the ids in both orders.
  const isSorted =
    sortByPriority(list).map((q) => q.id).join() === list.map((q) => q.id).join();

  function sort() {
    setBrief((b) => ({ ...b, questions: sortByPriority(b.questions) }));
    flash("Sorted: high priority questions are now first.");
  }

  async function handleCopy() {
    const ok = await copyText(questionsToText(list, withSuggestions));
    flash(ok ? "Copied. Paste it into your chat or email." : "Copy failed. Select the text and copy it yourself.");
  }

  const hasText = list.some((q) => q.text.trim());

  return (
    <section className="mt-5 rounded-xl border border-amber-300 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-amber-900">To be confirmed</h2>
          <p className="mt-1 text-sm text-slate-600">
            Points the client has not settled. A <strong>Suggestion</strong> is a proposal from
            the tool, not something the client said. Type the answer (or use the suggestion) and
            add it to the overview. Whatever stays here is what you send to the client.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={sort}
            disabled={list.length < 2 || isSorted}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {isSorted && list.length > 1 ? "Sorted by priority" : "Sort by priority"}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!hasText}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            Copy questions
          </button>
        </div>
      </div>

      <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={withSuggestions}
          onChange={(e) => setWithSuggestions(e.target.checked)}
          className="h-4 w-4 accent-indigo-600"
        />
        Include suggestions when copying
      </label>

      <p className="mt-2 text-xs text-slate-500">
        Priority here means: <strong>high</strong> = ask first, because you cannot start or
        estimate without the answer; <strong>medium</strong> = matters, but can wait;{" "}
        <strong>low</strong> = a minor detail.
      </p>

      <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-green-700">
        {note}
      </p>

      {list.length === 0 && (
        <p className="mt-2 rounded-lg bg-green-50 p-3 text-sm text-green-900">
          Nothing left to confirm. Everything is in the overview. Add your own question below
          if you have one.
        </p>
      )}

      <ol className="mt-2 space-y-3">
        {list.map((q, i) => {
          const suggestion = (q.suggestion || "").trim();
          return (
            <li
              key={q.id}
              className="grid grid-cols-[1.75rem_1fr] items-start gap-3 rounded-lg border border-slate-200 p-3"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
                {i + 1}
              </span>

              <div className="min-w-0">
                <AutoTextarea
                  value={q.text}
                  onChange={(text) => update(q.id, { text })}
                  placeholder="Write a question for the client"
                  label={`Question ${i + 1}`}
                />

                {suggestion && (
                  <div className="mt-2 flex flex-wrap items-start gap-2 rounded-lg bg-sky-50 p-2 text-sm text-sky-900">
                    <span className="min-w-0 flex-1">
                      <strong>Suggestion:</strong> {suggestion}
                    </span>
                    <button
                      type="button"
                      onClick={() => update(q.id, { answer: q.suggestion })}
                      className="shrink-0 rounded border border-sky-300 bg-white px-2 py-1 text-xs font-medium text-sky-800 hover:bg-sky-100"
                    >
                      Use suggestion
                    </button>
                  </div>
                )}

                <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1">
                  <AutoTextarea
                    value={q.answer}
                    onChange={(answer) => update(q.id, { answer })}
                    placeholder="Type the answer once you have it"
                    label={`Answer to question ${i + 1}`}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Priority:</span>
                    <div
                      role="radiogroup"
                      aria-label={`Priority of question ${i + 1}`}
                      className="flex overflow-hidden rounded-lg border border-slate-300"
                    >
                      {["high", "medium", "low"].map((p) => (
                        <button
                          key={p}
                          type="button"
                          role="radio"
                          aria-checked={q.priority === p}
                          onClick={() => update(q.id, { priority: p })}
                          className={`px-2.5 py-1 text-xs font-medium ${
                            q.priority === p
                              ? PRIORITY_STYLE[p]
                              : "bg-white text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setBrief((b) => confirmQuestion(b, q.id))}
                    disabled={!q.answer.trim()}
                    className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    Add to overview
                  </button>

                  <button
                    type="button"
                                        onClick={() => {
                      if (
                        !q.text.trim() ||
                        window.confirm("Remove this question? That point will no longer be listed as still to be confirmed.")
                      ) {
                        remove(q.id);
                      }
                    }}
                    className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-red-600"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <button
        type="button"
        onClick={add}
        className="mt-3 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
      >
        + Add a question
      </button>
    </section>
  );
}