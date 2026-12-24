import { CATEGORY_LABEL } from "./constants";

// The order sections appear in the brief
const ORDER = [
  "project_type",
  "pages",
  "features",
  "design",
  "content",
  "responsibilities",
  "timeline",
  "budget",
  "technical",
  "definition_of_done",
  "other",
];

// Unique id for every line, so React can track lines while they are edited or deleted
let counter = 0;
export const uid = () => `l${++counter}`;

export function buildBrief(analysis) {
  const sections = [];

  for (const cat of ORDER) {
    const inCat = analysis.items.filter((i) => i.category === cat);
    const confirmed = inCat.filter((i) => i.label === "confirmed");
    const open = inCat.filter((i) => i.label !== "confirmed");

    const lines = [
      ...confirmed.map((i) => ({ id: uid(), text: i.text, tbc: false, sourceItemId: i.id })),
      ...open.map((i) => ({ id: uid(), text: i.text, base: i.text, tbc: true, sourceItemId: i.id })),
    ];

    if (lines.length === 0) {
      if (cat === "other") continue; // skip an empty "Other" section
      lines.push({ id: uid(), text: "", tbc: true, sourceItemId: null });
    }
    sections.push({ key: cat, title: CATEGORY_LABEL[cat], lines });
  }

  sections.push({
    key: "assumptions",
    title: "Assumptions",
    lines: [
      {
        id: uid(),
        text: "No assumptions have been made. Anything the client did not state is marked To be confirmed.",
        tbc: false,
        sourceItemId: null,
      },
    ],
  });

    // The checklist and the questions come from the verified analysis
  const itemText = new Map(analysis.items.map((i) => [i.id, i.text]));

  const deliverables = analysis.deliverables.map((d) => ({
    id: uid(),
    text: d.text,
    done: false,
    sourceItemId: d.sourceItemId,
  }));

  const questions = analysis.questions.map((q) => ({
    id: uid(),
    text: q.question,
    priority: q.priority,
    about: itemText.get(q.relatedItemId) || null,
  }));

  return {
    title: "Project brief",
    overview: { text: analysis.overview || "", tbc: !analysis.overview, auto: true },
    sections,
    deliverables,
    questions,
  };
}

export function countOpen(brief) {
  const lines = brief.sections.flatMap((s) => s.lines);
  return lines.filter((l) => l.tbc).length + (currentOverview(brief).tbc ? 1 : 0);
}

export const visibleLines = (lines) => lines.filter((l) => l.text.trim() || l.tbc);

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

// Put the most important questions first (the sort keeps the order of equal ones)
export const sortByPriority = (questions) =>
  [...questions].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

// The message the user pastes into chat or email
export function questionsToText(questions) {
  const lines = questions
    .filter((q) => q.text.trim())
    .map((q, i) => `${i + 1}. ${q.text.trim()}`);
  if (lines.length === 0) return "";
  return [
    "Hi! Before I start, I have a few questions about your project:",
    "",
    ...lines,
    "",
    "Thank you!",
  ].join("\n");
}
const oneLine = (s) => s.replace(/\s+/g, " ").trim();

// Turn the brief into Markdown text. Used for copying and for the .md download.
export function briefToMarkdown(brief, original = "") {
  const out = [];
  const open = countOpen(brief);

  out.push(`# ${oneLine(brief.title) || "Project brief"}`, "");
  out.push(
    open
      ? `> ${open} ${open === 1 ? "point is" : "points are"} still to be confirmed with the client.`
      : "> Everything in this brief is confirmed.",
    ""
  );

  const line = (l) => {
    const t = oneLine(l.text);
    if (l.tbc) return t ? `- **To be confirmed:** ${t}` : "- **To be confirmed**";
    return `- ${t}`;
  };

  const overview = visibleLines([currentOverview(brief)]);
  if (overview.length) out.push("## Project overview", "", ...overview.map(line), "");

  for (const s of brief.sections) {
    const shown = visibleLines(s.lines);
    if (!shown.length) continue;
    out.push(`## ${s.title}`, "", ...shown.map(line), "");
  }

  const deliverables = brief.deliverables.filter((d) => d.text.trim());
  if (deliverables.length) {
    out.push(
      "## Deliverables checklist",
      "",
      ...deliverables.map((d) => `- [${d.done ? "x" : " "}] ${oneLine(d.text)}`),
      ""
    );
  }

  const questions = brief.questions.filter((q) => q.text.trim());
  if (questions.length) {
    out.push(
      "## Questions for the client",
      "",
      ...questions.map((q, i) => `${i + 1}. ${oneLine(q.text)}`),
      ""
    );
  }

  if (original.trim()) {
    out.push(
      "## Original client request",
      "",
      ...original.trim().split(/\r?\n/).map((l) => `> ${l}`),
      ""
    );
  }

  out.push(
    "---",
    "*Draft prepared with BriefReady from the client's request. Items marked To be confirmed have not been agreed.*",
    ""
  );
  return out.join("\n");
}

// An overview written from the confirmed lines as they are right now
export function autoOverview(brief) {
  const confirmed = brief.sections
    .filter((s) => s.key !== "assumptions")
    .flatMap((s) => s.lines)
    .filter((l) => !l.tbc && l.text.trim())
    .map((l) => oneLine(l.text).replace(/[.\s]+$/, ""));
  return confirmed.length ? `Confirmed so far: ${confirmed.join("; ")}.` : "";
}

// The overview to show: live while "auto", the user's own text once they edit it
export function currentOverview(brief) {
  if (brief.overview.auto) {
    const text = autoOverview(brief);
    return { text, tbc: !text, auto: true };
  }
  return brief.overview;
}