"use client";

import { ArrowUpRight, X } from "lucide-react";
import { useId, useRef, type ReactNode } from "react";

/**
 * Button that opens secondary detail (a full table, a spec sheet) in a native <dialog>:
 * focus trap, Esc-to-close and an inert page behind it come built in.
 */
export function DetailModal({ trigger, title, children }: { trigger: string; title: string; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  const id = useId();

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="group inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2 text-[14px] transition-colors duration-300 hover:border-accent hover:text-accent-ink"
      >
        {trigger}
        <ArrowUpRight aria-hidden className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={1.5} />
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={id}
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto max-h-[88dvh] w-[min(1040px,94vw)] overflow-auto rounded-[20px] bg-bg p-0 text-fg shadow-2xl backdrop:bg-fg/60 backdrop:backdrop-blur-sm"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-bg/95 px-6 py-4 backdrop-blur md:px-8">
          <h2 id={id} className="font-serif text-[22px] tracking-[-0.01em]">
            {title}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="grid size-9 place-items-center rounded-full transition-colors hover:bg-fg/5 hover:text-accent-ink"
          >
            <X aria-hidden className="size-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="px-6 py-6 md:px-8 md:py-8">{children}</div>
      </dialog>
    </>
  );
}
