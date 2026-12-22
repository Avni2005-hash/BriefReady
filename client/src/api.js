// All calls to the BriefReady server live here.
// In development, Vite forwards /api to the Express server.
// When deployed, set VITE_API_URL to the server's address.
const BASE = import.meta.env.VITE_API_URL || "";

export async function analyze(text) {
  let res;
  try {
    res = await fetch(`${BASE}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
  } catch {
    throw new Error("Cannot reach the server. Check your connection and try again.");
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Something went wrong. Please try again.");
  }
  return data; // { original, analysis }
}

export async function checkHealth() {
  const res = await fetch(`${BASE}/api/health`);
  if (!res.ok) throw new Error("Server not healthy");
  return res.json();
}