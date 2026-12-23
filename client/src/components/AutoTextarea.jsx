import { useLayoutEffect, useRef } from "react";

// A text box that grows with its content, so long lines are never cut off
export default function AutoTextarea({
  value,
  onChange,
  placeholder,
  textClass = "text-slate-900",
  label,
}) {
  const ref = useRef(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      ref={ref}
      rows={1}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={`w-full resize-none overflow-hidden bg-transparent text-sm leading-7 outline-none placeholder:text-slate-400 ${textClass}`}
    />
  );
}