"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  CanvasArea,
  ColorField,
  ControlsPanel,
  Section,
  SectionButton,
  SelectField,
  SliderField,
  ToggleField,
  ToolShell,
} from "@/components/tool-shell";
import { tools } from "@/features/tool-registry";
import {
  defaultTransitionSettings,
  EASE_OPTIONS,
  PRESET_OPTIONS,
  PRESETS,
  STAGGER_MAX,
  STAGGER_MIN,
  staggerToThickness,
  thicknessToStagger,
  type EaseOption,
  type PresetId,
  type TransitionSettings,
  type WaveDirection,
  WAVE_DIRECTIONS,
} from "./defaults";
import { exportTransitionCode } from "./export-code";
import { MOCK_PAGES, MockupSite, type MockPageId } from "./mockup-pages";
import {
  PixelTransitionRunner,
  type PixelTransitionHandle,
} from "./pixel-transition-runner";

function matchPreset(settings: TransitionSettings): PresetId | "" {
  for (const [id, cfg] of Object.entries(PRESETS)) {
    const keys = Object.keys(cfg) as (keyof TransitionSettings)[];
    if (keys.every((k) => cfg[k] === settings[k])) return id as PresetId;
  }
  return "";
}

const PRESET_FIELD_OPTIONS = [
  { value: "", label: "Custom" },
  ...PRESET_OPTIONS.map((o) => ({ value: o.value, label: o.label })),
] as const;

export function TransitionTool() {
  const [settings, setSettings] = useState<TransitionSettings>(
    defaultTransitionSettings,
  );
  const [activePage, setActivePage] = useState<MockPageId>("home");
  const DEFAULT_SITE_BACKGROUND = "#ffe5e5";
  const [siteBackground, setSiteBackground] = useState(DEFAULT_SITE_BACKGROUND);
  const runnerRef = useRef<PixelTransitionHandle>(null);
  const busyRef = useRef(false);

  function update<K extends keyof TransitionSettings>(
    key: K,
    value: TransitionSettings[K],
  ) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  function applyPreset(id: string) {
    if (!id) return;
    const cfg = PRESETS[id as PresetId];
    if (cfg) setSettings({ ...cfg });
  }

  function handleNavigate(next: MockPageId) {
    if (next === activePage || busyRef.current) return;
    busyRef.current = true;
    runnerRef.current
      ?.flash(() => setActivePage(next))
      .finally(() => {
        busyRef.current = false;
      });
  }

  function handlePreview() {
    if (busyRef.current) return;
    busyRef.current = true;
    runnerRef.current?.preview().finally(() => {
      busyRef.current = false;
    });
  }

  const thickness = staggerToThickness(settings.staggerEach);
  const activePresetId = matchPreset(settings);

  return (
    <ToolShell
      toolLabel="Transition"
      tools={tools}
      activeToolId="transition"
      onExport={() => exportTransitionCode(settings)}
      exportLabel="Export code"
    >
      <CanvasArea>
        <div
          className="relative h-full w-full max-w-[1100px] rounded-lg border border-border overflow-hidden bg-white shadow-sm"
        >
          <MockupSite
            active={activePage}
            onNavigate={handleNavigate}
            background={siteBackground}
          />
          <PixelTransitionRunner ref={runnerRef} settings={settings} />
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
        onReset={() => {
          setSettings({ ...defaultTransitionSettings });
          setSiteBackground(DEFAULT_SITE_BACKGROUND);
        }}
      >
        <Section title="Preset">
          <SelectField
            label="Preset"
            value={activePresetId}
            options={PRESET_FIELD_OPTIONS}
            onChange={(v) => applyPreset(v)}
          />
          <SectionButton onClick={handlePreview}>Preview</SectionButton>
        </Section>

        <Section title="Motion">
          <SliderField
            label="Wave Thickness"
            value={thickness}
            min={0}
            max={100}
            step={1}
            onChange={(v) => update("staggerEach", thicknessToStagger(v))}
          />
          <SliderField
            label="Cover Speed"
            value={settings.coverDur}
            min={0.02}
            max={0.6}
            step={0.005}
            format={(v) => `${v.toFixed(3)}s`}
            onChange={(v) => update("coverDur", Number(v.toFixed(3)))}
          />
          <SliderField
            label="Reveal Speed"
            value={settings.revealDur}
            min={0.02}
            max={0.6}
            step={0.005}
            format={(v) => `${v.toFixed(3)}s`}
            onChange={(v) => update("revealDur", Number(v.toFixed(3)))}
          />
          <SliderField
            label="Hold At Peak"
            value={settings.hold}
            min={0}
            max={0.3}
            step={0.005}
            format={(v) => `${v.toFixed(3)}s`}
            onChange={(v) => update("hold", Number(v.toFixed(3)))}
          />
        </Section>

        <Section title="Shape">
          <SelectField<WaveDirection>
            label="Direction"
            value={settings.direction}
            options={WAVE_DIRECTIONS}
            onChange={(v) => update("direction", v)}
          />
          <SliderField
            label="Pixel Size"
            value={settings.pixelSize}
            min={8}
            max={120}
            step={2}
            format={(v) => `${v}px`}
            onChange={(v) => update("pixelSize", v)}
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

        <Section title="Style">
          <ColorField
            label="Color"
            color={settings.color}
            opacity={settings.colorOpacity}
            onColorChange={(v) => update("color", v)}
            onOpacityChange={(v) =>
              update("colorOpacity", Math.min(100, Math.max(0, v)))
            }
            showPipette={false}
          />
          <ToggleField
            label="Grid Outline"
            checked={settings.showOutline}
            onCheckedChange={(v) => update("showOutline", v)}
          />
        </Section>

        <Section title="Advanced" defaultOpen={false}>
          <SliderField
            label="Raw Stagger"
            value={settings.staggerEach}
            min={STAGGER_MIN}
            max={STAGGER_MAX}
            step={0.00001}
            format={(v) => `${(v * 1000).toFixed(3)}ms`}
            onChange={(v) => update("staggerEach", v)}
          />
          <SelectField<EaseOption>
            label="Cover Ease"
            value={settings.coverEase}
            options={EASE_OPTIONS}
            onChange={(v) => update("coverEase", v)}
          />
          <SelectField<EaseOption>
            label="Reveal Ease"
            value={settings.revealEase}
            options={EASE_OPTIONS}
            onChange={(v) => update("revealEase", v)}
          />
        </Section>

        <Section title="Mockup Site" defaultOpen={false}>
          <SelectField<MockPageId>
            label="Active Page"
            value={activePage}
            options={MOCK_PAGES.map((p) => ({ value: p.id, label: p.label }))}
            onChange={(v) => handleNavigate(v)}
          />
          <ColorField
            label="Site Background"
            color={siteBackground}
            opacity={100}
            onColorChange={setSiteBackground}
            onOpacityChange={() => {}}
            showPipette={false}
          />
        </Section>
      </ControlsPanel>
    </ToolShell>
  );
}
