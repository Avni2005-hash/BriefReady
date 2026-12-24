import { CATEGORY_LABEL } from "./constants";

// The order confirmed requirements appear in the overview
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

// Unique id for every line and question, so React can track them while they are edited
let counter = 0;
export const uid = () => `l${++counter}`;

const oneLine = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const rank = (cat) => {
  const i = ORDER.indexOf(cat);
  return i === -1 ? ORDER.length : i;
};

export function buildBrief(analysis) {
  const itemById = new Map(analysis.items.map((i) => [i.id, i]));

  // Confirmed items become the project overview (and the deliverables checklist)
  const requirements = analysis.items
    .filter((i) => i.label === "confirmed")
    .sort((a, b) => rank(a.category) - rank(b.category))
    .map((i) => ({ id: uid(), text: i.text, done: false, origin: "request" }));

  // Everything unclear or missing is a question, with a suggested answer where one exists
  const questions = analysis.questions.map((q) => {
    const item = itemById.get(q.relatedItemId);
    return {
      id: uid(),
      text: q.question,
      priority: q.priority,
      suggestion: q.suggestion || "",
      answer: "",
      topic: item ? CATEGORY_LABEL[item.category] : "",
    };
  });

  return { title: "Project brief", requirements, questions };
}

// Number of points still to be confirmed
export const countOpen = (brief) => brief.questions.filter((q) => q.text.trim()).length;

// The sentence that goes into the overview when a question is answered
function answerToRequirement(q, answer) {
  const topic = q.topic || oneLine(q.text).replace(/[?.!\s]+$/, "");
  return `${topic}: ${answer}`;
}

// Move an answered question into the overview
export function confirmQuestion(brief, id) {
  const q = brief.questions.find((x) => x.id === id);
  if (!q || !q.answer.trim()) return brief;
  const answer = oneLine(q.answer);
  const sug = oneLine(q.suggestion);
  return {
    ...brief,
    requirements: [
      ...brief.requirements,
      {
        id: uid(),
        text: answerToRequirement(q, answer),
        done: false,
        origin: sug && answer === sug ? "suggestion" : "answer",
        answer: q.answer,
        fromQuestion: { id: q.id, text: q.text, priority: q.priority, suggestion: q.suggestion, topic: q.topic },
      },
    ],
    questions: brief.questions.filter((x) => x.id !== id),
  };
}

// Put an answered line back into the questions
export function undoAnswer(brief, reqId) {
  const r = brief.requirements.find((x) => x.id === reqId);
  if (!r || !r.fromQuestion) return brief;
  return {
    ...brief,
    requirements: brief.requirements.filter((x) => x.id !== reqId),
    questions: [...brief.questions, { ...r.fromQuestion, answer: r.answer || "" }],
  };
}

const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

// Most important questions first (the sort keeps the order of equal ones)
export const sortByPriority = (questions) =>
  [...questions].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

// The message the user pastes into chat or email
export function questionsToText(questions, withSuggestions = true) {
  const lines = questions
    .filter((q) => q.text.trim())
    .map((q, i) => {
      const sug = withSuggestions ? oneLine(q.suggestion) : "";
      return `${i + 1}. ${oneLine(q.text)}${sug ? ` (Suggestion: ${sug})` : ""}`;
    });
  if (lines.length === 0) return "";
  return [
    "Hi! Before I start, I have a few questions about your project:",
    "",
    ...lines,
    "",
    "Thank you!",
  ].join("\n");
}

// The whole brief as Markdown, for copying and downloading
export function briefToMarkdown(brief, original = "") {
  const out = [];
  const open = countOpen(brief);
  const reqs = brief.requirements.filter((r) => r.text.trim());
  const questions = brief.questions.filter((q) => q.text.trim());

  out.push(`# ${oneLine(brief.title) || "Project brief"}`, "");
  out.push(
    open
      ? `> ${open} ${open === 1 ? "point is" : "points are"} still to be confirmed with the client.`
      : "> Everything in this brief is confirmed.",
    ""
  );

  out.push("## Project overview and deliverables", "");
  if (reqs.length) {
    out.push(
      ...reqs.map(
        (r) =>
          `- [${r.done ? "x" : " "}] ${oneLine(r.text)}${r.origin === "suggestion" ? " *(proposed, to be agreed)*" : ""}`
      )
    );
  } else {
    out.push("Nothing has been confirmed yet.");
  }
  out.push("");

  if (questions.length) {
    out.push("## To be confirmed", "");
    questions.forEach((q, i) => {
      out.push(`${i + 1}. ${oneLine(q.text)}`);
      if (oneLine(q.suggestion)) out.push(`   - Suggestion: ${oneLine(q.suggestion)}`);
    });
    out.push("");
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
    "*Draft prepared with BriefReady from the client's request. Points under To be confirmed have not been agreed.*",
    ""
  );
  return out.join("\n");
}