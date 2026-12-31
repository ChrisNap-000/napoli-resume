"use client";

import { useId, useRef } from "react";
import { Icon } from "@/components/icon";

export function SqlDialog({ title, children }: { title: string; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  return (
    <>
      <button type="button" onClick={() => dialog.current?.showModal()}
        className="no-print inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-line px-3 text-sm font-medium text-accent hover:bg-accent-wash">
        <Icon name="code" className="size-4" />
        <span><span className="max-sm:sr-only">Show the </span>SQL</span>
        <span className="sr-only">: {title}</span>
      </button>
      <dialog ref={dialog} aria-labelledby={heading}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        className="m-auto max-h-[85dvh] w-[min(56rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card p-0 text-ink">
        <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-line bg-card px-5 py-3">
          <h2 id={heading} className="font-semibold">{title}</h2>
          <button type="button" onClick={() => dialog.current?.close()} aria-label="Close"
            className="grid size-9 cursor-pointer place-items-center rounded-lg text-muted hover:bg-sunken hover:text-ink">
            <Icon name="close" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </dialog>
    </>
  );
}
