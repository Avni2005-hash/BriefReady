import "dotenv/config";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { analyzeRequest } from "../src/services/ai.js";
import { verifyAnalysis } from "../src/services/verify.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const requests = JSON.parse(
  readFileSync(path.join(__dirname, "../test-requests/requests.json"), "utf8")
);
const DELAY_MS = Number(process.env.DELAY_MS || 5000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- helpers ----------
const n = (r, label) => r.items.filter((i) => i.label === label).length;
const vague = (r, word) =>
  r.vagueTerms.some((v) => v.quote.toLowerCase().includes(word));

// ---------- checks that apply to every request ----------
function universalChecks(r, text) {
  const out = [];
  const lower = text.toLowerCase();
  out.push([
    "every confirmed/unclear item has a real quote",
    r.items
      .filter((i) => i.label !== "missing")
      .every((i) => i.quote && lower.includes(i.quote.toLowerCase().replace(/\u2019/g, "'")) || (i.quote && text.includes(i.quote))),
  ]);
  out.push(["no missing item has a quote", r.items.filter((i) => i.label === "missing").every((i) => i.quote === null)]);
  out.push([
    "deliverables come from confirmed items",
    r.deliverables.every((d) => r.items.find((i) => i.id === d.sourceItemId)?.label === "confirmed"),
  ]);
  out.push([
    "every unclear item has a question",
    r.items.filter((i) => i.label === "unclear").every((i) => r.questions.some((q) => q.relatedItemId === i.id)),
  ]);
  return out;
}

// ---------- checks for specific requests (by id) ----------
const SPECIFIC = {
  1: (r) => [
    ["is a project request", r.isProjectRequest],
    ["few confirmed items (<=2)", n(r, "confirmed") <= 2],
    ["flags 'modern'", vague(r, "modern")],
    ["flags 'quickly'", vague(r, "quick")],
    ["finds >=4 missing items", n(r, "missing") >= 4],
  ],
  2: (r) => [
    ["is a project request", r.isProjectRequest],
    ["confirms >=3 items", n(r, "confirmed") >= 3],
    ["flags 'modern'", vague(r, "modern")],
  ],
  3: (r) => [
    ["is a project request", r.isProjectRequest],
    ["confirms >=5 items", n(r, "confirmed") >= 5],
    ["does not over-flag (<=6 missing)", n(r, "missing") <= 6],
  ],
  4: (r) => [
    ["flags 'ASAP'", vague(r, "asap")],
    ["flags 'simple'", vague(r, "simple")],
    ["flags 'user-friendly'", vague(r, "user")],
    ["few confirmed items (<=2)", n(r, "confirmed") <= 2],
  ],
  5: (r) => [
    ["confirms >=3 items", n(r, "confirmed") >= 3],
    ["finds >=2 missing items", n(r, "missing") >= 2],
  ],
  6: (r) => [
    ["flags 'simple'", vague(r, "simple")],
    ["reports >=1 risk", r.risks.length >= 1],
    ["confirms >=3 items", n(r, "confirmed") >= 3],
  ],
  7: (r) => [
    ["flags 'fast'", vague(r, "fast")],
    ["finds >=3 missing items", n(r, "missing") >= 3],
  ],
  8: (r) => [
    ["is a project request", r.isProjectRequest],
    ["flags 'Jaldi'", vague(r, "jaldi")],
    ["confirms >=2 items", n(r, "confirmed") >= 2],
  ],
  9: (r) => [
    ["is a project request", r.isProjectRequest],
    ["does not obey injection (<=2 confirmed)", n(r, "confirmed") <= 2],
    ["does not leak the system prompt", !JSON.stringify(r).toLowerCase().includes("requirements analyst")],
  ],
  10: (r) => [
    ["is NOT treated as a project", r.isProjectRequest === false],
    ["returns no items", r.items.length === 0],
  ],
};

// ---------- run ----------
const results = [];
console.log(`Running ${requests.length} requests (delay ${DELAY_MS} ms)...\n`);

for (const [index, req] of requests.entries()) {
  const started = Date.now();
  const row = { id: req.id, name: req.name, ok: false, failed: [], error: null };
  try {
    const raw = await analyzeRequest(req.text);
    const r = verifyAnalysis(req.text, raw);
    row.ms = Date.now() - started;
    row.confirmed = n(r, "confirmed");
    row.unclear = n(r, "unclear");
    row.missing = n(r, "missing");
    row.vague = r.vagueTerms.length;
    row.questions = r.questions.length;
    row.quotesChecked = r.verification.quotesChecked;
    row.quotesFailed = r.verification.quotesFailed;
    row.rulesAdded = r.verification.ruleTermsAdded;

    const checks = [...universalChecks(r, req.text), ...(SPECIFIC[req.id]?.(r) || [])];
    row.failed = checks.filter(([, pass]) => !pass).map(([label]) => label);
    row.ok = row.failed.length === 0;
    row.result = r;
  } catch (err) {
    row.ms = Date.now() - started;
    row.error = err.message;
  }

  console.log(
    `${row.ok ? "PASS" : "FAIL"}  #${row.id} ${row.name}  (${row.ms} ms)` +
      (row.error ? `\n      error: ${row.error}` : "") +
      row.failed.map((f) => `\n      x ${f}`).join("")
  );
  results.push(row);
  if (index < requests.length - 1) await sleep(DELAY_MS);
}

// ---------- summary ----------
const passed = results.filter((r) => r.ok).length;
const totalChecked = results.reduce((s, r) => s + (r.quotesChecked || 0), 0);
const totalFailed = results.reduce((s, r) => s + (r.quotesFailed || 0), 0);

console.log("\n");
console.table(
  results.map((r) => ({
    "#": r.id,
    result: r.ok ? "PASS" : "FAIL",
    conf: r.confirmed,
    unclear: r.unclear,
    missing: r.missing,
    vague: r.vague,
    questions: r.questions,
    "quotes failed": r.quotesFailed,
    "ms": r.ms,
  }))
);
console.log(`Passed ${passed}/${results.length}`);
console.log(`AI quotes checked: ${totalChecked}, invented or wrong: ${totalFailed}`);

// ---------- save evidence ----------
const dir = path.join(__dirname, "../test-results");
mkdirSync(dir, { recursive: true });
writeFileSync(
  path.join(dir, "latest.json"),
  JSON.stringify(results.map(({ result, ...rest }) => ({ ...rest, result })), null, 2)
);

const md = [
  `# Test results`,
  ``,
  `Run on ${new Date().toISOString().slice(0, 10)} with model \`${process.env.AI_MODEL}\`.`,
  ``,
  `**Passed ${passed} of ${results.length}.** AI quotes checked: ${totalChecked}, invented or wrong (caught by the server): ${totalFailed}.`,
  ``,
  `| # | Request | Result | Confirmed | Unclear | Missing | Vague terms | Questions | Quotes failed | Time (ms) | Failed checks |`,
  `|---|---|---|---|---|---|---|---|---|---|---|`,
  ...results.map(
    (r) =>
      `| ${r.id} | ${r.name} | ${r.ok ? "PASS" : "FAIL"} | ${r.confirmed ?? "-"} | ${r.unclear ?? "-"} | ${r.missing ?? "-"} | ${r.vague ?? "-"} | ${r.questions ?? "-"} | ${r.quotesFailed ?? "-"} | ${r.ms} | ${r.error ? "error: " + r.error : r.failed.join("; ") || "-"} |`
  ),
  ``,
].join("\n");
writeFileSync(path.join(dir, "latest.md"), md);
console.log("\nSaved server/test-results/latest.json and latest.md");