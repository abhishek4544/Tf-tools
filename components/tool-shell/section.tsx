"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";

type SectionProps = {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
};

export function Section({ title, defaultOpen = true, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="bg-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3.5 py-[17px] bg-card border-b border-border hover:bg-accent/40 transition-colors"
      >
        <span className="text-[12px] font-medium text-foreground tracking-[-0.12px]">
          {title}
        </span>
        {open ? (
          <ChevronDown className="w-[14px] h-[14px] text-foreground" strokeWidth={1.75} />
        ) : (
          <ChevronRight className="w-[14px] h-[14px] text-foreground" strokeWidth={1.75} />
        )}
      </button>
      {open ? (
        <div className="px-[7px] py-3 flex flex-col gap-[7px]">{children}</div>
      ) : null}
    </div>
  );
}
