"use client";

import Image from "next/image";
import { useState } from "react";
import {
  CanvasArea,
  ColorField,
  ControlsPanel,
  Section,
  SliderField,
  ToolShell,
} from "@/components/tool-shell";
import { tools } from "@/features/tool-registry";
import { defaultDitherSettings, type DitherSettings } from "./defaults";
import { DitherHoverBackground } from "./dither-hover-background";
import { exportDitherCode } from "./export-code";

export function BackgroundDitherTool() {
  const [settings, setSettings] = useState<DitherSettings>(
    defaultDitherSettings,
  );

  function update<K extends keyof DitherSettings>(
    key: K,
    value: DitherSettings[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  return (
    <ToolShell
      toolLabel="Background Dither"
      tools={tools}
      activeToolId="background-dither"
      onExport={() => exportDitherCode(settings)}
      exportLabel="Export code"
    >
      <CanvasArea>
        <div className="relative h-full w-full max-w-[1100px] rounded-lg border border-border overflow-hidden shadow-sm">
          <DitherHoverBackground
            baseColor={settings.baseColor}
            gridColor={settings.gridColor}
            gridSize={settings.gridSize}
            dotRadius={settings.dotRadius}
            ditherColor={settings.ditherColor}
            radiusPercent={settings.radiusPercent}
            followDurationMs={settings.followDurationMs}
            fadeDurationMs={settings.fadeDurationMs}
            intensity={settings.intensity}
            ditherDotSize={settings.ditherDotSize}
            jitter={settings.jitter}
            opacity={settings.opacity}
            blobWobble={settings.blobWobble}
            blobLobes={settings.blobLobes}
            blobMorphMs={settings.blobMorphMs}
            velocitySaturation={settings.velocitySaturation}
            velocityDecayMs={settings.velocityDecayMs}
          />
          <div className="relative z-10 flex items-end h-full p-6 pointer-events-none">
            <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/60">
              Move cursor over the canvas
            </span>
          </div>
        </div>
      </CanvasArea>

      <ControlsPanel
        title="POTATOO"
        author="abhishek thapa"
        icon={
          <Image
            src="/figma/potatoo-logo.svg"
            alt="POTATOO"
            width={42}
            height={24}
            className="block"
          />
        }
        onReset={() => setSettings({ ...defaultDitherSettings })}
      >
        <Section title="Surface">
          <ColorField
            label="Base Color"
            color={settings.baseColor}
            opacity={100}
            onColorChange={(v) => update("baseColor", v)}
            onOpacityChange={() => {}}
            showPipette={false}
          />
          <ColorField
            label="Grid Color"
            color={settings.gridColor}
            opacity={100}
            onColorChange={(v) => update("gridColor", v)}
            onOpacityChange={() => {}}
            showPipette={false}
          />
          <SliderField
            label="Grid Size"
            value={settings.gridSize}
            min={4}
            max={40}
            step={1}
            format={(v) => `${v}px`}
            onChange={(v) => update("gridSize", v)}
          />
          <SliderField
            label="Dot Radius"
            value={settings.dotRadius}
            min={0}
            max={4}
            step={0.25}
            format={(v) => `${v}px`}
            onChange={(v) => update("dotRadius", v)}
          />
          <SliderField
            label="Opacity"
            value={Math.round(settings.opacity * 100)}
            min={0}
            max={100}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => update("opacity", v / 100)}
          />
        </Section>

        <Section title="Hover Blob">
          <ColorField
            label="Dither Color"
            color={settings.ditherColor}
            opacity={100}
            onColorChange={(v) => update("ditherColor", v)}
            onOpacityChange={() => {}}
            showPipette={false}
          />
          <SliderField
            label="Blob Radius"
            value={Math.round(settings.radiusPercent * 100)}
            min={5}
            max={100}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => update("radiusPercent", v / 100)}
          />
          <SliderField
            label="Intensity"
            value={Math.round(settings.intensity * 100)}
            min={0}
            max={200}
            step={5}
            format={(v) => `${v}%`}
            onChange={(v) => update("intensity", v / 100)}
          />
          <SliderField
            label="Dot Size"
            value={settings.ditherDotSize}
            min={0.5}
            max={8}
            step={0.25}
            format={(v) => `${v}px`}
            onChange={(v) => update("ditherDotSize", v)}
          />
          <SliderField
            label="Jitter"
            value={Math.round(settings.jitter * 100)}
            min={0}
            max={100}
            step={5}
            format={(v) => `${v}%`}
            onChange={(v) => update("jitter", v / 100)}
          />
        </Section>

        <Section title="Blob Shape">
          <SliderField
            label="Wobble"
            value={Math.round(settings.blobWobble * 100)}
            min={0}
            max={70}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => update("blobWobble", v / 100)}
          />
          <SliderField
            label="Lobes"
            value={settings.blobLobes}
            min={2}
            max={8}
            step={1}
            onChange={(v) => update("blobLobes", v)}
          />
          <SliderField
            label="Morph Cycle"
            value={settings.blobMorphMs}
            min={500}
            max={10000}
            step={100}
            format={(v) => `${(v / 1000).toFixed(1)}s`}
            onChange={(v) => update("blobMorphMs", v)}
          />
        </Section>

        <Section title="Response">
          <SliderField
            label="Follow"
            value={settings.followDurationMs}
            min={50}
            max={2000}
            step={10}
            format={(v) => `${v}ms`}
            onChange={(v) => update("followDurationMs", v)}
          />
          <SliderField
            label="Fade"
            value={settings.fadeDurationMs}
            min={50}
            max={2000}
            step={10}
            format={(v) => `${v}ms`}
            onChange={(v) => update("fadeDurationMs", v)}
          />
          <SliderField
            label="Velocity Sat."
            value={settings.velocitySaturation}
            min={0}
            max={5}
            step={0.1}
            format={(v) => v.toFixed(1)}
            onChange={(v) => update("velocitySaturation", v)}
          />
          <SliderField
            label="Velocity Decay"
            value={settings.velocityDecayMs}
            min={50}
            max={2000}
            step={10}
            format={(v) => `${v}ms`}
            onChange={(v) => update("velocityDecayMs", v)}
          />
        </Section>
      </ControlsPanel>
    </ToolShell>
  );
}
