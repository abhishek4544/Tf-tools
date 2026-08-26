"use client";

import Link from "next/link";
import { ChevronDown, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type ToolOption = {
  id: string;
  label: string;
  description?: string;
  href: string;
};

export type TopbarActionVariant = "export" | "toggle";

export type ExportItem = {
  key: string;
  label: string;
  description?: string;
  onSelect: () => void;
};

type TopbarProps = {
  toolLabel?: string;
  tools?: readonly ToolOption[];
  activeToolId?: string;
  onToolSwitcherClick?: () => void;
  onExport?: () => void;
  exportLabel?: string;
  /** When provided, the export button opens a menu of choices instead of firing onExport. */
  exportItems?: ExportItem[];
  /** "export" (default) renders a right caret for a dropdown affordance.
   *  "toggle" renders a Play/Pause icon on the left and no caret. */
  actionVariant?: TopbarActionVariant;
  /** For actionVariant="toggle": true = playing (shows Pause), false = paused (shows Play). */
  toggleActive?: boolean;
};

export function Topbar({
  toolLabel = "Untitled tool",
  tools = [],
  activeToolId,
  onToolSwitcherClick,
  onExport,
  exportLabel = "Export as",
  exportItems,
  actionVariant = "export",
  toggleActive = false,
}: TopbarProps) {
  const [isToolMenuOpen, setIsToolMenuOpen] = useState(false);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const toolMenuRef = useRef<HTMLDivElement>(null);
  const exportMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function closeOnOutsidePointer(event: PointerEvent) {
      if (!toolMenuRef.current?.contains(event.target as Node)) {
        setIsToolMenuOpen(false);
      }
      if (!exportMenuRef.current?.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePointer);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePointer);
  }, []);

  return (
    <header className="flex items-center gap-2 bg-transparent">
      <div ref={toolMenuRef} className="relative">
        <button
          type="button"
          onClick={() => {
            setIsToolMenuOpen((open) => !open);
            onToolSwitcherClick?.();
          }}
          className="flex items-center gap-3 p-3 rounded-[8px] bg-[#f9f9f9] border border-border hover:bg-accent transition-colors text-[14px] font-medium text-foreground leading-none"
          aria-label="Switch tool"
          aria-expanded={isToolMenuOpen}
          aria-haspopup="menu"
        >
          <span>{toolLabel}</span>
          <ChevronDown
            className={`w-[14px] h-[14px] text-foreground transition-transform ${
              isToolMenuOpen ? "rotate-180" : ""
            }`}
            strokeWidth={1.75}
          />
        </button>
        {isToolMenuOpen ? (
          <div
            role="menu"
            aria-label="Available tools"
            className="absolute left-0 top-full z-30 mt-2 min-w-[232px] rounded-[8px] border border-border bg-card p-1"
          >
            {tools.map((tool) => {
              const active = tool.id === activeToolId;
              return (
                <Link
                  key={tool.id}
                  href={tool.href}
                  role="menuitem"
                  aria-current={active ? "page" : undefined}
                  onClick={() => setIsToolMenuOpen(false)}
                  className={`block rounded-[6px] px-3 py-2 text-[12px] font-medium transition-colors ${
                    active
                      ? "bg-muted text-foreground"
                      : "text-foreground hover:bg-accent"
                  }`}
                >
                  <span className="block">{tool.label}</span>
                  {tool.description ? (
                    <span className="mt-0.5 block text-[10px] font-medium text-muted-foreground">
                      {tool.description}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ) : null}
      </div>
      <div ref={exportMenuRef} className="relative">
        <button
          type="button"
          onClick={() => {
            if (exportItems && exportItems.length > 0) {
              setIsExportMenuOpen((open) => !open);
            } else {
              onExport?.();
            }
          }}
          aria-pressed={actionVariant === "toggle" ? toggleActive : undefined}
          aria-haspopup={exportItems ? "menu" : undefined}
          aria-expanded={exportItems ? isExportMenuOpen : undefined}
          className="flex items-center gap-2 p-3 rounded-[8px] bg-foreground text-background text-[14px] font-medium leading-none tracking-[-0.14px] hover:opacity-90 transition-opacity"
        >
          {actionVariant === "toggle" ? (
            toggleActive ? (
              <Pause className="w-[14px] h-[14px]" strokeWidth={1.75} />
            ) : (
              <Play className="w-[14px] h-[14px]" strokeWidth={1.75} />
            )
          ) : null}
          <span>{exportLabel}</span>
          {actionVariant === "export" ? (
            <ChevronDown
              className={`w-[14px] h-[14px] transition-transform ${isExportMenuOpen ? "rotate-180" : ""}`}
              strokeWidth={1.75}
            />
          ) : null}
        </button>
        {exportItems && isExportMenuOpen ? (
          <div
            role="menu"
            aria-label="Export format"
            className="absolute left-0 top-full z-30 mt-2 min-w-[232px] rounded-[8px] border border-border bg-card p-1"
          >
            {exportItems.map((item) => (
              <button
                key={item.key}
                type="button"
                role="menuitem"
                onClick={() => {
                  setIsExportMenuOpen(false);
                  item.onSelect();
                }}
                className="block w-full text-left rounded-[6px] px-3 py-2 text-[12px] font-medium text-foreground hover:bg-accent transition-colors"
              >
                <span className="block">{item.label}</span>
                {item.description ? (
                  <span className="mt-0.5 block text-[10px] font-medium text-muted-foreground">
                    {item.description}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </header>
  );
}
