import { useEffect, useState } from "react";
import { analyze } from "../api";
import { SAMPLES } from "../samples";

const MIN = 10;
const MAX = 5000;

export default function InputPage({ onResult }) {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [notProject, setNotProject] = useState("");

  // Count seconds while waiting, so the page never looks frozen
  useEffect(() => {
    if (!loading) return;
    setSeconds(0);
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [loading]);

  const trimmed = text.trim();
  const tooShort = trimmed.length < MIN;
  const tooLong = text.length > MAX;

  async function handleAnalyze() {
    if (loading || tooShort || tooLong) return;
    setError("");
    setNotProject("");
    setLoading(true);
    try {
      const { original, analysis } = await analyze(trimmed);
      if (analysis.isProjectRequest === false) {
        setNotProject(
          analysis.notProjectReason ||
            "That does not look like a project request. Please describe what you want built."
        );
      } else {
        onResult(original, analysis);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") handleAnalyze();
  }

  function fillSample(sampleText) {
    setText(sampleText);
    setError("");
    setNotProject("");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-indigo-700">BriefReady</h1>
        <p className="mt-3 text-lg text-slate-600">
          Paste a project request. Get a clear brief that shows what is
          confirmed, what is unclear and what is still missing.
        </p>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <label htmlFor="request" className="block text-sm font-semibold text-slate-700">
          Client's project request
        </label>

        <textarea
          id="request"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          rows={8}
          placeholder="Paste the message or email you received, for example: Build a modern website quickly."
          className="mt-2 w-full resize-y rounded-lg border border-slate-300 p-3 text-base leading-relaxed outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:bg-slate-100"
        />

        <div className="mt-1 flex justify-between text-xs text-slate-500">
          <span>Tip: press Ctrl + Enter to analyse</span>
          <span className={tooLong ? "font-semibold text-red-600" : ""}>
            {text.length} / {MAX}
          </span>
        </div>

        <div className="mt-4">
          <p className="text-sm font-semibold text-slate-700">Try an example</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => fillSample(s.text)}
                disabled={loading}
                className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-sm text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {notProject && (
          <div role="status" className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            {notProject}
          </div>
        )}

        <div className="mt-5 flex items-center gap-4">
          <button
            type="button"
            onClick={handleAnalyze}
            disabled={loading || tooShort || tooLong}
            className="rounded-lg bg-indigo-600 px-6 py-2.5 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? "Analysing..." : "Analyse request"}
          </button>

          {loading && (
            <p className="text-sm text-slate-600" aria-live="polite">
              <span className="mr-2 inline-block h-3 w-3 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent align-middle" />
                            {seconds < 20
                ? `Reading the request (${seconds}s). This usually takes 5 to 20 seconds.`
                : `Still working (${seconds}s). If the server was asleep, the first request can take up to a minute.`}
            </p>
          )}
        </div>
      </section>

      <p className="mt-4 text-center text-xs text-slate-500">
        Your text is sent to an AI service for analysis. Please do not paste
        passwords, payment details or other confidential information. The
        result is a draft: every item can be checked against the original
        wording and edited.
      </p>
    </div>
  );
}