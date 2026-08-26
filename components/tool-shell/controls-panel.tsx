"use client";

import { RotateCcw } from "lucide-react";

type ControlsPanelProps = {
  title: string;
  author?: string;
  icon?: React.ReactNode;
  onReset?: () => void;
  children: React.ReactNode;
};

export function ControlsPanel({
  title,
  author,
  icon,
  onReset,
  children,
}: ControlsPanelProps) {
  return (
    <aside className="absolute top-0 right-0 bottom-0 w-[335px] flex flex-col z-10">
      <div className="flex-1 min-h-0 rounded-[10px] bg-card border border-border flex flex-col overflow-hidden">
        {/* Panel header (grey) */}
        <header className="flex items-center justify-between bg-[#f9f9f9] border-b border-border px-3.5 py-3">
          <div className="flex items-center gap-1.5 min-w-0">
            {icon ? (
              <div className="w-[42px] h-6 flex items-center justify-center shrink-0 text-foreground">
                {icon}
              </div>
            ) : null}
            <div className="min-w-0 flex flex-col gap-[3px]">
              <div className="text-[18px] leading-none font-semibold text-foreground uppercase tracking-[-0.18px] truncate">
                {title}
              </div>
              {author ? (
                <div className="text-[10px] font-medium text-muted-foreground tracking-[-0.1px] truncate">
                  by {author}
                </div>
              ) : null}
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 shrink-0 text-foreground hover:opacity-70 transition-opacity"
          >
            <RotateCcw className="w-[14px] h-[14px]" strokeWidth={1.75} />
            <span className="text-[12px] font-medium tracking-[-0.12px]">
              Reset
            </span>
          </button>
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
          {children}
        </div>
      </div>
    </aside>
  );
}
