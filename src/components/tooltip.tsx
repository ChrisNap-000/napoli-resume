"use client";

import { useEffect, useId, useState } from "react";

type Tip = { key: string | number; x: number; y: number; content: React.ReactNode };

const WIDTH = 288;

/**
 * One tooltip shared by all marks in a chart. Spread `bind(key, content)` on each
 * mark and render `tooltip` once. Shows on mouse hover and keyboard focus; Escape hides it.
 */
export function useTooltip() {
  const id = useId();
  const [tip, setTip] = useState<Tip | null>(null);
  const open = tip !== null;

  useEffect(() => {
    if (!open) return;
    const hide = () => setTip(null);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, { passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide);
    };
  }, [open]);

  const bind = (key: Tip["key"], content: React.ReactNode) => ({
    "aria-describedby": tip?.key === key ? id : undefined,
    onPointerMove: (e: React.PointerEvent) => {
      if (e.pointerType === "mouse") setTip({ key, x: e.clientX + 14, y: e.clientY + 16, content });
    },
    onPointerLeave: () => setTip(null),
    onFocus: (e: React.FocusEvent) => {
      if (!e.currentTarget.matches(":focus-visible")) return;
      const box = e.currentTarget.getBoundingClientRect();
      setTip({ key, x: box.left + 24, y: box.bottom + 6, content });
    },
    onBlur: () => setTip(null),
  });

  // Keep it on screen: slide left at the right edge, open upward near the bottom.
  const above = tip !== null && tip.y > window.innerHeight * 0.65;
  const tooltip = tip && (
    <div id={id} role="tooltip"
      className="pointer-events-none fixed z-30 rounded-xl border border-line bg-card p-3.5 text-sm shadow-lg"
      style={{
        width: WIDTH,
        left: Math.max(8, Math.min(tip.x, window.innerWidth - WIDTH - 24)),
        top: above ? tip.y - 32 : tip.y,
        transform: above ? "translateY(-100%)" : undefined,
      }}>
      {tip.content}
    </div>
  );
  return { bind, tooltip };
}
