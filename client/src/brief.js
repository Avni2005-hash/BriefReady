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
      ...open.map((i) => ({ id: uid(), text: i.text, tbc: true, sourceItemId: i.id })),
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

  return {
    title: "Project brief",
    overview: { text: analysis.overview || "", tbc: !analysis.overview },
    sections,
  };
}

export function countOpen(brief) {
  const lines = brief.sections.flatMap((s) => s.lines);
  return lines.filter((l) => l.tbc).length + (brief.overview.tbc ? 1 : 0);
}

export const visibleLines = (lines) => lines.filter((l) => l.text.trim() || l.tbc);