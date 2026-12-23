import { useState } from "react";
import AutoTextarea from "./AutoTextarea";
import { uid, sortByPriority, questionsToText } from "../brief";
import { copyText } from "../clipboard";
import { PRIORITY_STYLE } from "../constants";

export default function QuestionsEditor({ brief, setBrief }) {
  const list = brief.questions;
  const [copied, setCopied] = useState("");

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
      questions: [...b.questions, { id: uid(), text: "", priority: "medium", about: null }],
    }));

  // Is the list already in priority order? Compare the ids in both orders.
  const isSorted =
    sortByPriority(list).map((q) => q.id).join() === list.map((q) => q.id).join();

  function sort() {
    setBrief((b) => ({ ...b, questions: sortByPriority(b.questions) }));
    setCopied("Sorted: high priority questions are now first.");
    setTimeout(() => setCopied(""), 3000);
  }

  async function handleCopy() {
    const ok = await copyText(questionsToText(list));
    setCopied(ok ? "Copied. Paste it into your chat or email." : "Copy failed. Select the text and copy it yourself.");
    setTimeout(() => setCopied(""), 3000);
  }

  const hasText = list.some((q) => q.text.trim());

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Questions for the client</h2>
          <p className="mt-1 text-sm text-slate-600">
            Each question is about something unclear or missing. Edit them, reorder
            them with priority, then copy the message and send it.
          </p>
        </div>
        <div className="flex gap-2">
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

      <p className="mt-2 text-xs text-slate-500">
        Priority here means: <strong>high</strong> = ask first, because you cannot start or
        estimate without the answer; <strong>medium</strong> = matters, but can wait;{" "}
        <strong>low</strong> = a minor detail.
      </p>

      <p role="status" aria-live="polite" className="mt-2 min-h-5 text-sm text-green-700">
        {copied}
      </p>

      {list.length === 0 && (
        <p className="mt-2 rounded-lg bg-green-50 p-3 text-sm text-green-900">
          No questions were needed for this request. Add your own below if you have any.
        </p>
      )}

      <ol className="mt-2 space-y-3">
        {list.map((q, i) => (
          <li key={q.id} className="grid grid-cols-[1.75rem_1fr] items-start gap-3 rounded-lg border border-slate-200 p-3">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-100 text-xs font-semibold text-slate-700">
              {i + 1}
            </span>

            <div>
              <AutoTextarea
                value={q.text}
                onChange={(text) => update(q.id, { text })}
                placeholder="Write a question for the client"
                label={`Question ${i + 1}`}
              />
              {q.about && (
                <p className="text-xs text-slate-500">About: {q.about}</p>
              )}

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
                  onClick={() => remove(q.id)}
                  className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 hover:text-red-600"
                >
                  Remove
                </button>
              </div>
            </div>
          </li>
        ))}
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