"use client";

import { ChevronRight, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export type AddMenuItem = {
  key: string;
  label: string;
  /** If provided, hovering/clicking this item opens a submenu instead of firing onSelect. */
  submenu?: AddMenuItem[];
  onSelect?: () => void;
};

type LayersPanelProps = {
  title?: string;
  onAdd?: () => void;
  addLabel?: string;
  /** When provided, the Add button opens a menu instead of firing onAdd. */
  addMenu?: AddMenuItem[];
  children: React.ReactNode;
};

/**
 * Left-side inspector for a layer stack. Mirrors ControlsPanel geometry
 * (335px, top/right/bottom-inset) and its card/header/scroll pattern.
 * The Add button can either be a single click (onAdd) or open a two-level
 * menu (addMenu) — used by tools that support multiple layer types.
 */
export function LayersPanel({
  title = "Layers",
  onAdd,
  addLabel = "Add layer",
  addMenu,
  children,
}: LayersPanelProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [submenuKey, setSubmenuKey] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function close(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false);
        setSubmenuKey(null);
      }
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);

  const activeSubmenu = submenuKey
    ? addMenu?.find((i) => i.key === submenuKey)?.submenu
    : null;

  return (
    <aside className="absolute top-[56px] left-0 bottom-0 w-[335px] flex flex-col z-10">
      <div className="flex-1 min-h-0 rounded-[10px] bg-card border border-border flex flex-col overflow-hidden">
        <header className="flex items-center justify-between px-3.5 py-3">
          <div className="min-w-0">
            <div className="text-[14px] leading-none font-medium text-foreground tracking-[-0.14px] truncate">
              {title}
            </div>
          </div>
          {onAdd || addMenu ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  if (addMenu && addMenu.length > 0) {
                    setMenuOpen((open) => !open);
                    setSubmenuKey(null);
                  } else {
                    onAdd?.();
                  }
                }}
                aria-haspopup={addMenu ? "menu" : undefined}
                aria-expanded={addMenu ? menuOpen : undefined}
                className="flex items-center gap-2 shrink-0 text-foreground hover:opacity-70 transition-opacity"
              >
                <Plus className="w-[14px] h-[14px]" strokeWidth={1.75} />
                <span className="text-[14px] font-medium tracking-[-0.14px] leading-none">
                  {addLabel}
                </span>
              </button>
              {addMenu && menuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 top-full z-30 mt-2 min-w-[200px] rounded-[8px] border border-border bg-card p-1"
                >
                  {activeSubmenu ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setSubmenuKey(null)}
                        className="w-full flex items-center gap-1 rounded-[6px] px-2 py-1.5 text-[10px] font-medium text-muted-foreground hover:bg-accent uppercase tracking-wider"
                      >
                        ← Back
                      </button>
                      {activeSubmenu.map((sub) => (
                        <button
                          key={sub.key}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setMenuOpen(false);
                            setSubmenuKey(null);
                            sub.onSelect?.();
                          }}
                          className="block w-full text-left rounded-[6px] px-3 py-2 text-[12px] font-medium text-foreground hover:bg-accent transition-colors"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </>
                  ) : (
                    addMenu.map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          if (item.submenu && item.submenu.length > 0) {
                            setSubmenuKey(item.key);
                          } else {
                            setMenuOpen(false);
                            item.onSelect?.();
                          }
                        }}
                        className="block w-full text-left rounded-[6px] px-3 py-2 text-[12px] font-medium text-foreground hover:bg-accent transition-colors flex items-center justify-between gap-2"
                      >
                        <span>{item.label}</span>
                        {item.submenu ? (
                          <ChevronRight
                            className="w-[12px] h-[12px] text-muted-foreground"
                            strokeWidth={1.75}
                          />
                        ) : null}
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </div>
          ) : null}
        </header>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar">
          {children}
        </div>
      </div>
    </aside>
  );
}
