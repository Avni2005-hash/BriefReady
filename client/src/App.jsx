import { useEffect, useState } from "react";
import InputPage from "./components/InputPage";
import ReviewPage from "./components/ReviewPage";
import { checkHealth } from "./api";

const KEY = "briefready:result";

export default function App() {
  const [result, setResultState] = useState(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
      // Only restore a saved result that has what the screens need
      return saved?.original && Array.isArray(saved?.analysis?.items) ? saved : null;
    } catch {
      return null;
    }
  });

  // Wake a sleeping server as soon as the page opens, so the first analysis is not slow
  useEffect(() => {
    checkHealth().catch(() => {});
  }, []);

  function setResult(value) {
    setResultState(value);
    try {
      if (value) {
        sessionStorage.setItem(KEY, JSON.stringify(value));
      } else {
        sessionStorage.removeItem(KEY);
        sessionStorage.removeItem("briefready:brief");
      }
    } catch {
      // storage blocked or full: the app still works, it just won't survive a refresh
    }
  }

  if (!result) {
    return <InputPage onResult={(original, analysis) => setResult({ original, analysis })} />;
  }

  return (
    <ReviewPage
      original={result.original}
      analysis={result.analysis}
      onBack={() => setResult(null)}
    />
  );
}