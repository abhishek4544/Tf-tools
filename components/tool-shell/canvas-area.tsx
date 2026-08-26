"use client";

type CanvasAreaProps = {
  children: React.ReactNode;
  /**
   * When true, reserve 355px of left clearance so the canvas doesn't sit
   * beneath a LayersPanel. Off by default — tools without a left panel keep
   * the tighter 4px left inset.
   */
  hasLeftPanel?: boolean;
};

/**
 * The absolutely-positioned canvas that fills the padded stage.
 * Preview-only — size controls now live in the topbar via SizeControls.
 */
export function CanvasArea({ children, hasLeftPanel = false }: CanvasAreaProps) {
  return (
    <div
      className={`absolute inset-0 flex items-center justify-center pt-20 pb-4 pr-[355px] overflow-hidden ${
        hasLeftPanel ? "pl-[355px]" : "pl-4"
      }`}
    >
      <div className="relative h-full w-full flex items-center justify-center min-h-0">
        {children}
      </div>
    </div>
  );
}
