"use client";

import { Eye, EyeOff, Lock, Menu, Trash2, Unlock } from "lucide-react";
import { cn } from "@/lib/utils";

export type ReorderPosition = "before" | "after" | null;

type LayerRowProps = {
  name: string;
  active?: boolean;
  visible?: boolean;
  locked?: boolean;
  onSelect?: () => void;
  onToggleVisibility?: (next: boolean) => void;
  onToggleLock?: (next: boolean) => void;
  onDelete?: () => void;
  /** Reorder support — when provided, the row becomes draggable via the grip. */
  onReorderStart?: () => void;
  onReorderOver?: (position: "before" | "after") => void;
  onReorderDrop?: () => void;
  onReorderEnd?: () => void;
  /** Drop indicator drawn on this row while a peer is being dragged over it. */
  reorderPreview?: ReorderPosition;
  isDragging?: boolean;
};

export function LayerRow({
  name,
  active = false,
  visible = true,
  locked = false,
  onSelect,
  onToggleVisibility,
  onToggleLock,
  onDelete,
  onReorderStart,
  onReorderOver,
  onReorderDrop,
  onReorderEnd,
  reorderPreview = null,
  isDragging = false,
}: LayerRowProps) {
  const showLock = active || locked;
  const showEye = active || !visible;
  const showTrash = active && !!onDelete;
  const badgeBg = active ? "bg-white" : "bg-muted";
  const draggable = !!onReorderStart;
  return (
    <div
      draggable={draggable}
      onDragStart={(e) => {
        if (!draggable) return;
        e.dataTransfer.effectAllowed = "move";
        // Firefox needs data set to initiate the drag.
        e.dataTransfer.setData("text/plain", "layer-row");
        onReorderStart?.();
      }}
      onDragOver={(e) => {
        if (!draggable) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = "move";
        const rect = e.currentTarget.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        onReorderOver?.(e.clientY < midY ? "before" : "after");
      }}
      onDrop={(e) => {
        if (!draggable) return;
        e.preventDefault();
        onReorderDrop?.();
      }}
      onDragEnd={() => {
        if (!draggable) return;
        onReorderEnd?.();
      }}
      className={cn(
        "relative flex items-center gap-1 px-3.5 py-1.5 border-b border-border transition-colors",
        active ? "bg-[#ebebeb]" : "hover:bg-accent/40",
        isDragging ? "opacity-40" : "",
      )}
    >
      {reorderPreview === "before" ? (
        <span className="pointer-events-none absolute inset-x-2 top-0 h-[2px] bg-foreground rounded-full" />
      ) : null}
      {reorderPreview === "after" ? (
        <span className="pointer-events-none absolute inset-x-2 bottom-0 h-[2px] bg-foreground rounded-full" />
      ) : null}
      <div
        className={cn(
          "flex-1 min-w-0 flex items-center gap-1",
          !visible && !active ? "opacity-25" : "",
        )}
      >
        <span
          className={cn(
            "w-[14px] h-[14px] flex items-center justify-center shrink-0 text-foreground",
            draggable ? "cursor-grab active:cursor-grabbing" : "",
          )}
          aria-hidden
        >
          <Menu className="w-[14px] h-[14px]" strokeWidth={1.75} />
        </span>
        <button
          type="button"
          onClick={onSelect}
          className="flex-1 min-w-0 text-left text-[12px] font-medium text-foreground truncate tracking-[-0.12px]"
        >
          {name}
        </button>
      </div>
      {showLock && onToggleLock ? (
        <button
          type="button"
          aria-label={locked ? "Unlock layer" : "Lock layer"}
          aria-pressed={locked}
          onClick={(e) => {
            e.stopPropagation();
            onToggleLock(!locked);
          }}
          className={cn(
            "w-[22px] h-[22px] flex items-center justify-center rounded-[4px] shrink-0 text-foreground transition-colors",
            badgeBg,
          )}
        >
          {locked ? (
            <Lock className="w-[14px] h-[14px]" strokeWidth={1.75} />
          ) : (
            <Unlock className="w-[14px] h-[14px]" strokeWidth={1.75} />
          )}
        </button>
      ) : null}
      {showEye && onToggleVisibility ? (
        <button
          type="button"
          aria-label={visible ? "Hide layer" : "Show layer"}
          aria-pressed={visible}
          onClick={(e) => {
            e.stopPropagation();
            onToggleVisibility(!visible);
          }}
          className={cn(
            "w-[22px] h-[22px] flex items-center justify-center rounded-[4px] shrink-0 text-foreground transition-colors",
            !visible ? badgeBg : "",
          )}
        >
          {visible ? (
            <Eye className="w-[14px] h-[14px]" strokeWidth={1.75} />
          ) : (
            <EyeOff className="w-[14px] h-[14px]" strokeWidth={1.75} />
          )}
        </button>
      ) : null}
      {showTrash ? (
        <button
          type="button"
          aria-label="Delete layer"
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.();
          }}
          className="w-[22px] h-[22px] flex items-center justify-center rounded-[4px] shrink-0 text-red-500 hover:bg-red-500/10 transition-colors"
        >
          <Trash2 className="w-[14px] h-[14px]" strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}
