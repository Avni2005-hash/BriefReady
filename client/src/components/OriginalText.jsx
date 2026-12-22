import { useMemo } from "react";

// Cut the original text at every range boundary so overlapping quotes render correctly.
function buildSegments(original, items, vagueTerms) {
  const ranges = [];
  for (const it of items) {
    if (it.label !== "missing" && it.start != null && it.end != null) {
      ranges.push({ start: it.start, end: it.end, kind: it.label, id: it.id });
    }
  }
  for (const v of vagueTerms) {
    if (v.start != null && v.end != null) {
      ranges.push({ start: v.start, end: v.end, kind: "vague", id: null });
    }
  }

  const points = new Set([0, original.length]);
  for (const r of ranges) {
    points.add(Math.max(0, r.start));
    points.add(Math.min(original.length, r.end));
  }
  const sorted = [...points].sort((a, b) => a - b);

  const seenIds = new Set();
  const segments = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (a === b) continue;
    const covering = ranges.filter((r) => r.start <= a && r.end >= b);
    const ids = [...new Set(covering.filter((r) => r.id != null).map((r) => r.id))];
    const firstFor = ids.filter((id) => !seenIds.has(id));
    firstFor.forEach((id) => seenIds.add(id));

    let kind = "plain";
    if (covering.some((r) => r.kind === "vague")) kind = "vague";
    else if (covering.some((r) => r.kind === "unclear")) kind = "unclear";
    else if (covering.some((r) => r.kind === "confirmed")) kind = "confirmed";

    segments.push({ text: original.slice(a, b), kind, ids, firstFor });
  }
  return segments;
}

const STYLES = {
  plain: "",
  confirmed: "bg-green-100 text-green-950 cursor-pointer",
  unclear: "bg-amber-100 text-amber-950 cursor-pointer",
  vague:
    "bg-amber-200 text-amber-950 underline decoration-wavy decoration-amber-600 underline-offset-4 cursor-pointer",
};

export default function OriginalText({ original, items, vagueTerms, activeId, onSelect }) {
  const segments = useMemo(
    () => buildSegments(original, items, vagueTerms),
    [original, items, vagueTerms]
  );

  return (
    <div className="whitespace-pre-wrap break-words text-base leading-8 text-slate-800">
      {segments.map((seg, i) => {
        if (seg.kind === "plain") return <span key={i}>{seg.text}</span>;
        const active = activeId != null && seg.ids.includes(activeId);
        return (
          <span
            key={i}
            data-first={seg.firstFor.join(" ")}
            onClick={() => seg.ids.length && onSelect(active ? null : seg.ids[0])}
            className={`rounded px-0.5 transition ${STYLES[seg.kind]} ${
              active ? "ring-2 ring-indigo-500" : ""
            }`}
          >
            {seg.text}
          </span>
        );
      })}
    </div>
  );
}