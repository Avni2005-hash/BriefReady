import { useState } from "react";
import InputPage from "./components/InputPage";
import ReviewPage from "./components/ReviewPage";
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
    <ReviewPage
      original={result.original}
      analysis={result.analysis}
      onBack={() => setResult(null)}
    />
  );
}