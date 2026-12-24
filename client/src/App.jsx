import { useState } from "react";
import InputPage from "./components/InputPage";
import ReviewPage from "./components/ReviewPage";

const KEY = "briefready:result";

export default function App() {
  const [result, setResultState] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || "null");
    } catch {
      return null;
    }
  });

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