import { useState } from "react";
import InputPage from "./components/InputPage";

export default function App() {
  const [result, setResult] = useState(null); // { original, analysis }

  if (!result) {
    return (
      <InputPage
        onResult={(original, analysis) => setResult({ original, analysis })}
      />
    );
  }

  // Temporary placeholder. Step 3 replaces this with the real review screen.
  const { analysis } = result;
  const count = (label) => analysis.items.filter((i) => i.label === label).length;

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="text-2xl font-bold text-indigo-700">Analysis received</h1>
      <p className="mt-2 text-slate-700">
        Confirmed: {count("confirmed")} | Unclear: {count("unclear")} | Missing: {count("missing")}
      </p>
      <p className="mt-1 text-slate-700">Questions: {analysis.questions.length}</p>
      <button
        onClick={() => setResult(null)}
        className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
      >
        Analyse another request
      </button>
    </div>
  );
}