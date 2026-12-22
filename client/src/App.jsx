import { useEffect, useState } from "react";
import { checkHealth } from "./api";

export default function App() {
  const [status, setStatus] = useState("checking...");

  useEffect(() => {
    checkHealth()
      .then(() => setStatus("connected"))
      .catch(() => setStatus("cannot reach server"));
  }, []);

  return (
    <div className="mx-auto max-w-3xl p-8">
      <h1 className="text-3xl font-bold text-indigo-700">BriefReady</h1>
      <p className="mt-2 text-slate-600">Server status: {status}</p>
    </div>
  );
}