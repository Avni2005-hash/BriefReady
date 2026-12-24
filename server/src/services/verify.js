import { LABELS, CATEGORIES, PRIORITIES } from "./schema.js";

// ---------- Rule-based vague terms (works even if the AI misses them) ----------
const VAGUE_GROUPS = [
  {
    category: "design",
    pattern:
      "modern|simple|clean|sleek|elegant|professional|nice|beautiful|attractive|user[- ]friendly|intuitive|eye[- ]catching|easy to use",
    why: "Style and ease of use are subjective, with no examples or measurable standard.",
    question:
      "You mentioned \"{t}\". What does that mean to you? Can you share two or three websites or apps whose look you like?",
    priority: "medium",
  },
  {
    category: "timeline",
    pattern:
      "asap|as soon as possible|quick(?:ly)?|fast|soon|urgent(?:ly)?|right away|jaldi",
    why: "No actual date or duration is given.",
    question: "You mentioned \"{t}\". What exact date do you need this finished by?",
    priority: "high",
  },
  {
    category: "budget",
    pattern:
      "cheap(?:ly)?|affordable|low[- ]budget|small budget|tight budget|reasonable (?:price|cost)",
    why: "No budget amount or range is given.",
    question: "You mentioned \"{t}\". What budget or price range do you have in mind?",
    priority: "high",
  },
  {
    category: "other",
    pattern: "high[- ]quality|world[- ]class|powerful|robust|scalable",
    why: "Quality is claimed but not measurable.",
    question: "You mentioned \"{t}\". How will we both decide that this has been achieved?",
    priority: "medium",
  },
];

const VAGUE_REGEXES = VAGUE_GROUPS.map((g) => ({
  ...g,
  re: new RegExp(`(?<![\\p{L}\\p{N}])(?:${g.pattern})(?![\\p{L}\\p{N}])`, "giu"),
}));

function findRuleHits(original) {
  const hits = [];
  for (const g of VAGUE_REGEXES) {
    for (const m of original.matchAll(g.re)) {
      hits.push({
        term: m[0].toLowerCase(),
        quote: m[0],
        start: m.index,
        end: m.index + m[0].length,
        category: g.category,
        why: g.why,
        question: g.question.replace("{t}", m[0]),
        priority: g.priority,
      });
    }
  }
  return hits.sort((a, b) => a.start - b.start);
}

// ---------- Quote matching ----------
// Normalise text for comparison and remember where each character came from,
// so a match can be mapped back to the exact original wording.
function normalizeWithMap(str) {
  let norm = "";
  const map = [];
  let lastSpace = false;
  for (let i = 0; i < str.length; i++) {
    let ch = str[i];
    if (/\s/.test(ch)) {
      if (!lastSpace && norm.length) {
        norm += " ";
        map.push(i);
      }
      lastSpace = true;
      continue;
    }
    lastSpace = false;
    if (ch === "\u2018" || ch === "\u2019") ch = "'";
    else if (ch === "\u201C" || ch === "\u201D") ch = '"';
    const lower = ch.toLowerCase();
    norm += lower.length === 1 ? lower : ch;
    map.push(i);
  }
  return { norm, map };
}

const EDGE_PUNCT = /^[\s"'.,;:!?()\-]+|[\s"'.,;:!?()\-]+$/g;

function findSpan(o, original, quote) {
  if (typeof quote !== "string") return null;
  const q = normalizeWithMap(quote).norm.replace(EDGE_PUNCT, "");
  if (q.length < 2) return null;
  const idx = o.norm.indexOf(q);
  if (idx === -1) return null;
  const start = o.map[idx];
  const end = o.map[idx + q.length - 1] + 1;
  return { start, end, quote: original.slice(start, end) };
}

// ---------- Helpers ----------
const clean = (s, max = 300) =>
  typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, max) : "";
const oneOf = (v, list, fallback) => (list.includes(v) ? v : fallback);
const overlaps = (a, b) =>
  a.start != null && b.start != null && a.start < b.end && b.start < a.end;
const PRIORITY_ORDER = { high: 0, medium: 1, low: 2 };
// Questions about these topics never get a suggestion: only the client knows the answer
const NO_SUGGESTION = new Set(["budget", "timeline"]);
// ---------- Main ----------
export function verifyAnalysis(original, raw) {
  const stats = {
    quotesChecked: 0,
    quotesFailed: 0,
    downgraded: 0,
    ruleTermsAdded: 0,
    questionsAdded: 0,
    deliverablesDropped: 0,
  };

  if (!raw || typeof raw !== "object" || raw.isProjectRequest === false) {
    return {
      isProjectRequest: false,
      notProjectReason:
        clean(raw?.notProjectReason) ||
        "This does not look like a project request. Please describe what you want built.",
      overview: null,
      items: [],
      vagueTerms: [],
      deliverables: [],
      questions: [],
      risks: [],
      verification: stats,
    };
  }

  const o = normalizeWithMap(original);
  const ruleHits = findRuleHits(original);

  // 1. Items: check quotes, downgrade unproven claims
  const idMap = new Map(); // AI's id -> our id
  const items = [];
  for (const it of Array.isArray(raw.items) ? raw.items.slice(0, 30) : []) {
    const text = clean(it?.text);
    if (!text) continue;
    const item = {
      id: items.length + 1,
      label: oneOf(it.label, LABELS, "missing"),
      category: oneOf(it.category, CATEGORIES, "other"),
      text,
      quote: null,
      start: null,
      end: null,
      priority: oneOf(it.priority, PRIORITIES, "medium"),
      verified: false,
      note: null,
    };
    if (!idMap.has(it.id)) idMap.set(it.id, item.id);

    if (item.label !== "missing") {
      stats.quotesChecked++;
      const span = findSpan(o, original, it.quote);
      if (span) {
        Object.assign(item, { quote: span.quote, start: span.start, end: span.end, verified: true });
      } else {
        stats.quotesFailed++;
        stats.downgraded++;
        item.label = "missing";
        item.note = "The AI could not point to this in the request, so it is treated as not stated.";
      }
    }
    items.push(item);
  }

  // 2. A confirmed item that contains vague wording cannot be confirmed
  for (const item of items) {
    if (item.label === "confirmed" && ruleHits.some((h) => overlaps(h, item))) {
      item.label = "unclear";
      item.note = "Contains vague wording.";
      stats.downgraded++;
    }
  }

  // 3. Vague terms: verify the AI's, then add any the rules found
  const vagueTerms = [];
  for (const v of Array.isArray(raw.vagueTerms) ? raw.vagueTerms.slice(0, 20) : []) {
    const span = findSpan(o, original, v?.quote);
    if (!span) continue;
    const insideConfirmed = items.some(
      (it) => it.label === "confirmed" && it.start != null && span.start >= it.start && span.end <= it.end
    );
    const ruleBacked = ruleHits.some((h) => overlaps(h, span));
    if (insideConfirmed && !ruleBacked) continue;
    if (vagueTerms.some((x) => overlaps(x, span))) continue;
    vagueTerms.push({
      term: clean(v.term, 60) || span.quote,
      quote: span.quote,
      start: span.start,
      end: span.end,
      why: clean(v.why) || "This wording is not specific enough to act on.",
      source: "ai",
    });
  }
  for (const h of ruleHits) {
    if (vagueTerms.some((x) => overlaps(x, h))) continue;
    vagueTerms.push({
      term: h.term, quote: h.quote, start: h.start, end: h.end, why: h.why, source: "rule",
    });
    stats.ruleTermsAdded++;
  }
  vagueTerms.sort((a, b) => a.start - b.start);

  // 4. Every vague term needs an unclear item pointing at it
  for (const v of vagueTerms) {
    const covered = items.some((it) => it.label !== "missing" && overlaps(it, v));
    if (!covered && items.length < 40) {
      const hit = ruleHits.find((h) => overlaps(h, v));
      items.push({
        id: items.length + 1,
        label: "unclear",
        category: hit?.category || "other",
        text: clean(`"${v.quote}" is vague. ${v.why}`),
        quote: v.quote,
        start: v.start,
        end: v.end,
        priority: hit?.priority || "medium",
        verified: true,
        note: "Added by the vague-term check.",
      });
    }
  }

  const byId = new Map(items.map((i) => [i.id, i]));

  // 5. Deliverables: confirmed items only
  const deliverables = [];
  for (const d of Array.isArray(raw.deliverables) ? raw.deliverables.slice(0, 30) : []) {
    const text = clean(d?.text);
    const item = byId.get(idMap.get(d?.sourceItemId));
    if (!text || !item || item.label !== "confirmed") {
      stats.deliverablesDropped++;
      continue;
    }
    const key = `${item.id}|${text.toLowerCase()}`;
    if (deliverables.some((x) => x.key === key)) continue;
    deliverables.push({ key, text, sourceItemId: item.id, done: false });
  }
  deliverables.forEach((d) => delete d.key);

    // 6. Questions: one for every unresolved item, never about something already confirmed
  const questions = [];
  const seen = new Set();
  for (const q of Array.isArray(raw.questions) ? raw.questions.slice(0, 30) : []) {
    const question = clean(q?.question, 400);
    if (!question || seen.has(question.toLowerCase())) continue;

    const related = idMap.has(q.relatedItemId) ? idMap.get(q.relatedItemId) : null;
    const target = related != null ? byId.get(related) : null;
    if (target && target.label === "confirmed") continue; // already settled
    seen.add(question.toLowerCase());

    let suggestion = clean(q?.suggestion, 200) || null;
    if (!target || NO_SUGGESTION.has(target.category)) suggestion = null;

    questions.push({
      question,
      priority: oneOf(q.priority, PRIORITIES, target?.priority || "medium"),
      relatedItemId: related,
      suggestion,
      generated: false,
    });
  }
  // Make sure every unresolved item is asked about
  for (const item of items) {
    if (item.label === "confirmed" || questions.some((q) => q.relatedItemId === item.id)) continue;
    const hit = ruleHits.find((h) => overlaps(h, item));
    questions.push({
      question: hit ? hit.question : `Please clarify: ${item.text}`,
      priority: item.priority,
      relatedItemId: item.id,
      suggestion: null,
      generated: true,
    });
    stats.questionsAdded++;
  }
  questions.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
  // 7. Risks
  const risks = (Array.isArray(raw.risks) ? raw.risks.slice(0, 8) : [])
    .map((r) => ({ text: clean(r?.text, 400), severity: oneOf(r?.severity, PRIORITIES, "medium") }))
    .filter((r) => r.text);

  // 8. Overview: built from confirmed items only
  const confirmed = items.filter((i) => i.label === "confirmed");
  const overview = confirmed.length
    ? `Confirmed so far: ${confirmed.map((i) => i.text.replace(/[.\s]+$/, "")).join("; ")}.`
    : null;

  return {
    isProjectRequest: true,
    notProjectReason: null,
    overview,
    items,
    vagueTerms,
    deliverables,
    questions: questions.slice(0, 25),
    risks,
    verification: stats,
  };
}
