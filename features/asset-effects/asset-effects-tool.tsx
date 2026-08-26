"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  CanvasArea,
  ColorField,
  ControlsPanel,
  LayerRow,
  LayersPanel,
  Section,
  SectionButton,
  SelectField,
  SliderField,
  ToggleField,
  ToolShell,
} from "@/components/tool-shell";
import { tools } from "@/features/tool-registry";
import {
  drawComposition,
  loadImageFromFile,
  type CompositionName,
  type DitherAlgorithm,
  type DitherRegion,
  type GridStyle,
  type ImageFit,
  type ImageTransform,
  type Params,
  type PixelShape,
} from "./compositions";
import {
  ALGORITHM_OPTIONS,
  BLEND_MODES,
  CANVAS_SIZES,
  COMPOSITION_OPTIONS,
  FIT_OPTIONS,
  GRID_STYLE_OPTIONS,
  PIXEL_SHAPE_OPTIONS,
  REGION_OPTIONS,
  defaultAssetEffectSettings,
  parseCanvasSize,
  type AssetEffectSettings,
  type BlendMode,
  type CanvasSize,
} from "./defaults";

type LayerKey = "solid" | "effect" | "image";

type LayerState = Record<
  LayerKey,
  {
    visible: boolean;
    opacity: number; // 0..1
    blendMode: BlendMode;
  }
>;

const DEFAULT_LAYER_ORDER: LayerKey[] = ["effect", "image", "solid"];

const defaultLayerState = (): LayerState => ({
  solid: { visible: true, opacity: 1, blendMode: "source-over" },
  image: { visible: true, opacity: 1, blendMode: "source-over" },
  effect: { visible: true, opacity: 1, blendMode: "source-over" },
});

function drawTransformedImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
  t: ImageTransform,
) {
  const iw = image.naturalWidth;
  const ih = image.naturalHeight;
  const sr = iw / ih;
  const br = width / height;
  let baseW: number;
  let baseH: number;
  if (t.fit === "stretch") {
    baseW = width;
    baseH = height;
  } else if (t.fit === "cover" ? sr > br : sr < br) {
    baseH = height;
    baseW = height * sr;
  } else {
    baseW = width;
    baseH = width / sr;
  }
  const w = baseW * t.scale;
  const h = baseH * t.scale;
  const x = (width - w) / 2 + t.offsetX;
  const y = (height - h) / 2 + t.offsetY;
  ctx.drawImage(image, x, y, w, h);
}

function useDrawEffect(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  image: HTMLImageElement | null,
  composition: CompositionName,
  params: Params,
  width: number,
  height: number,
  layers: LayerState,
  order: LayerKey[],
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    // Iterate in reverse — bottom of the visual list is drawn first (background),
    // top of the list is drawn last (visually on top).
    for (let i = order.length - 1; i >= 0; i--) {
      const key = order[i];
      const layer = layers[key];
      if (!layer.visible || layer.opacity <= 0) continue;

      ctx.save();
      ctx.globalAlpha = layer.opacity;
      ctx.globalCompositeOperation =
        layer.blendMode as GlobalCompositeOperation;

      if (key === "solid") {
        ctx.fillStyle = params.background;
        ctx.fillRect(0, 0, width, height);
      } else if (key === "image" && image) {
        drawTransformedImage(ctx, image, width, height, params.transform);
      } else if (key === "effect" && image) {
        drawComposition(ctx, composition, width, height, image, params, {
          skipBackground: true,
        });
      }

      ctx.restore();
    }
  }, [canvasRef, image, composition, params, width, height, layers, order]);
}

export function AssetEffectsTool() {
  const [settings, setSettings] = useState<AssetEffectSettings>(
    defaultAssetEffectSettings,
  );
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [filename, setFilename] = useState<string>("asset");
  const [layerState, setLayerState] = useState<LayerState>(defaultLayerState);
  const [layerLocked, setLayerLocked] = useState<Record<LayerKey, boolean>>({
    solid: false,
    image: false,
    effect: false,
  });
  const [layerOrder, setLayerOrder] = useState<LayerKey[]>(DEFAULT_LAYER_ORDER);
  const [selectedLayer, setSelectedLayer] = useState<LayerKey>("effect");
  const [isCanvasDragging, setIsCanvasDragging] = useState(false);
  const [dragKey, setDragKey] = useState<LayerKey | null>(null);
  const [overKey, setOverKey] = useState<LayerKey | null>(null);
  const [overPosition, setOverPosition] = useState<"before" | "after" | null>(
    null,
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { width, height } = parseCanvasSize(settings.canvasSize);

  useDrawEffect(
    canvasRef,
    image,
    settings.composition,
    settings.params,
    width,
    height,
    layerState,
    layerOrder,
  );

  function updateParams<K extends keyof Params>(key: K, value: Params[K]) {
    setSettings((current) => ({
      ...current,
      params: { ...current.params, [key]: value },
    }));
  }

  function updateDither<K extends keyof Params["dither"]>(
    key: K,
    value: Params["dither"][K],
  ) {
    setSettings((current) => ({
      ...current,
      params: {
        ...current.params,
        dither: { ...current.params.dither, [key]: value },
      },
    }));
  }

  function updateTransform<K extends keyof Params["transform"]>(
    key: K,
    value: Params["transform"][K],
  ) {
    setSettings((current) => ({
      ...current,
      params: {
        ...current.params,
        transform: { ...current.params.transform, [key]: value },
      },
    }));
  }

  function updateLayer<K extends keyof LayerState[LayerKey]>(
    key: LayerKey,
    prop: K,
    value: LayerState[LayerKey][K],
  ) {
    setLayerState((current) => ({
      ...current,
      [key]: { ...current[key], [prop]: value },
    }));
  }

  const handleFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) return;
    setFilename(file.name.replace(/\.[^.]+$/, ""));
    const img = await loadImageFromFile(file);
    setImage(img);
  }, []);

  function download(dataUrl: string, extension: string) {
    const link = document.createElement("a");
    link.download = `${filename}-${settings.composition}.${extension}`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function exportPng() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    download(canvas.toDataURL("image/png"), "png");
  }

  function exportJpeg() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    download(canvas.toDataURL("image/jpeg", 0.82), "jpg");
  }

  function exportSvg() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <image xlink:href="${dataUrl}" width="${width}" height="${height}" />
</svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    download(url, "svg");
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function handleShuffle() {
    updateParams("seed", Math.floor(Math.random() * 1_000_000));
  }

  function handleReset() {
    setSettings(defaultAssetEffectSettings);
    setLayerState(defaultLayerState());
    setLayerLocked({ solid: false, image: false, effect: false });
    setLayerOrder(DEFAULT_LAYER_ORDER);
    setSelectedLayer("effect");
  }

  function deleteLayer(key: LayerKey) {
    if (key === "image") {
      setImage(null);
      setFilename("asset");
    }
    // "Delete" for a fixed-slot layer = hide it and reset its opacity/blend.
    setLayerState((current) => ({
      ...current,
      [key]: { visible: false, opacity: 1, blendMode: "source-over" },
    }));
  }

  // Drag-to-reorder.
  function handleReorderStart(key: LayerKey) {
    setDragKey(key);
  }
  function handleReorderOver(key: LayerKey, position: "before" | "after") {
    if (!dragKey || dragKey === key) {
      setOverKey(null);
      setOverPosition(null);
      return;
    }
    setOverKey(key);
    setOverPosition(position);
  }
  function handleReorderDrop(targetKey: LayerKey) {
    if (!dragKey || !overPosition || dragKey === targetKey) return;
    setLayerOrder((current) => {
      const next = current.filter((k) => k !== dragKey);
      const idx = next.indexOf(targetKey);
      if (idx === -1) return current;
      const insertAt = overPosition === "before" ? idx : idx + 1;
      return [...next.slice(0, insertAt), dragKey, ...next.slice(insertAt)];
    });
  }
  function handleReorderEnd() {
    setDragKey(null);
    setOverKey(null);
    setOverPosition(null);
  }

  const compositionLabel =
    COMPOSITION_OPTIONS.find((o) => o.value === settings.composition)?.label ??
    settings.composition;

  const isDither =
    settings.composition === "grid-dither" ||
    settings.composition === "multicolor-dither";

  const currentLayer = layerState[selectedLayer];
  const selectedLayerLabel =
    selectedLayer === "image"
      ? image
        ? filename
        : "Background image"
      : selectedLayer === "solid"
        ? "Solid layer"
        : `${compositionLabel} effect`;

  function renderLayerRow(key: LayerKey) {
    const state = layerState[key];
    const name =
      key === "solid"
        ? "Solid layer"
        : key === "image"
          ? image
            ? filename
            : "Background image"
          : `${compositionLabel} effect`;
    return (
      <LayerRow
        key={key}
        name={name}
        active={selectedLayer === key}
        visible={state.visible}
        locked={layerLocked[key]}
        onSelect={() => setSelectedLayer(key)}
        onToggleVisibility={(v) => updateLayer(key, "visible", v)}
        onToggleLock={(v) => setLayerLocked((prev) => ({ ...prev, [key]: v }))}
        onDelete={() => deleteLayer(key)}
        onReorderStart={() => handleReorderStart(key)}
        onReorderOver={(pos) => handleReorderOver(key, pos)}
        onReorderDrop={() => handleReorderDrop(key)}
        onReorderEnd={handleReorderEnd}
        reorderPreview={overKey === key ? overPosition : null}
        isDragging={dragKey === key}
      />
    );
  }

  return (
    <ToolShell
      toolLabel="Asset Effects"
      tools={tools}
      activeToolId="asset-effects"
      exportLabel="Export as"
      exportItems={[
        {
          key: "png",
          label: "PNG",
          description: "Lossless, full color · best quality",
          onSelect: exportPng,
        },
        {
          key: "jpg",
          label: "JPEG (optimised)",
          description: "Smaller file, ~82% quality",
          onSelect: exportJpeg,
        },
        {
          key: "svg",
          label: "SVG",
          description: "Wraps the raster export in an SVG document",
          onSelect: exportSvg,
        },
      ]}
    >
      <CanvasArea hasLeftPanel>
        <div
          className={`relative h-full w-full flex items-center justify-center rounded-md transition-colors ${
            isCanvasDragging ? "outline outline-2 outline-foreground/40" : ""
          }`}
          onDragOver={(e) => {
            if (dragKey) return; // layer drag, not file drag
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
            setIsCanvasDragging(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setIsCanvasDragging(false);
          }}
          onDrop={(e) => {
            if (dragKey) return;
            e.preventDefault();
            setIsCanvasDragging(false);
            const file = e.dataTransfer.files?.[0];
            if (file) void handleFile(file);
          }}
        >
          <div
            className="relative bg-white rounded-md border border-border overflow-hidden shadow-sm"
            style={{
              aspectRatio: `${width} / ${height}`,
              maxHeight: "100%",
              maxWidth: "100%",
            }}
          >
            <canvas
              ref={canvasRef}
              className="w-full h-full block"
              style={{ imageRendering: "pixelated" }}
            />
            {!image ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none">
                <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
                  Drop an image here
                </span>
                <span className="text-[10px] font-medium text-neutral-400">
                  or click Add layer in the Layers panel
                </span>
              </div>
            ) : null}
          </div>
        </div>
      </CanvasArea>

      <LayersPanel
        title="Layers"
        addLabel="Add layer"
        addMenu={[
          {
            key: "image",
            label: "Upload image",
            onSelect: () => fileInputRef.current?.click(),
          },
          {
            key: "solid",
            label: "Add solid",
            onSelect: () => {
              updateLayer("solid", "visible", true);
              setSelectedLayer("solid");
            },
          },
          {
            key: "effect",
            label: "Add effect",
            submenu: COMPOSITION_OPTIONS.map((c) => ({
              key: c.value,
              label: c.label,
              onSelect: () => {
                setSettings((current) => ({ ...current, composition: c.value }));
                updateLayer("effect", "visible", true);
                setSelectedLayer("effect");
              },
            })),
          },
        ]}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
            e.target.value = "";
          }}
        />
        {layerOrder.map((key) => renderLayerRow(key))}
      </LayersPanel>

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
        onReset={handleReset}
      >
        <Section title="Image">
          <SectionButton onClick={() => fileInputRef.current?.click()}>
            {image ? "Replace image" : "Upload image"}
          </SectionButton>
          <SelectField<ImageFit>
            label="Fit"
            value={settings.params.transform.fit}
            options={FIT_OPTIONS}
            onChange={(v) => updateTransform("fit", v)}
          />
          <SliderField
            label="Scale"
            value={Math.round(settings.params.transform.scale * 100)}
            min={20}
            max={300}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => updateTransform("scale", v / 100)}
          />
        </Section>

        <Section title={`Layer · ${selectedLayerLabel}`}>
          <SliderField
            label="Opacity"
            value={Math.round(currentLayer.opacity * 100)}
            min={0}
            max={100}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => updateLayer(selectedLayer, "opacity", v / 100)}
          />
          <SelectField<BlendMode>
            label="Blend Mode"
            value={currentLayer.blendMode}
            options={BLEND_MODES}
            onChange={(v) => updateLayer(selectedLayer, "blendMode", v)}
          />
        </Section>

        <Section title="Scene">
          <SelectField<CanvasSize>
            label="Canvas Size"
            value={settings.canvasSize}
            options={CANVAS_SIZES.map((o) => ({ value: o.value, label: o.label }))}
            onChange={(v) => setSettings((c) => ({ ...c, canvasSize: v }))}
          />
          <ColorField
            label="Background"
            color={settings.params.background}
            opacity={100}
            onColorChange={(v) => updateParams("background", v)}
            onOpacityChange={() => {}}
            showPipette={false}
          />
        </Section>

        <Section title="Grid & Scatter">
          <SliderField
            label="Pitch"
            value={settings.params.pitch}
            min={2}
            max={60}
            step={1}
            format={(v) => `${v}px`}
            onChange={(v) => updateParams("pitch", v)}
          />
          <SliderField
            label="Tile Scale"
            value={Math.round(settings.params.tileScale * 100)}
            min={10}
            max={100}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => updateParams("tileScale", v / 100)}
          />
          <SliderField
            label="Scatter"
            value={Math.round(settings.params.scatter * 100)}
            min={0}
            max={100}
            step={1}
            format={(v) => `${v}%`}
            onChange={(v) => updateParams("scatter", v / 100)}
          />
          {settings.composition === "halftone" ? (
            <SliderField
              label="Radial Size"
              value={Math.round((settings.params.radialSize ?? 0) * 100)}
              min={0}
              max={100}
              step={1}
              format={(v) => `${v}%`}
              onChange={(v) => updateParams("radialSize", v / 100)}
            />
          ) : null}
        </Section>

        <Section title="Composition">
          <SelectField<CompositionName>
            label="Type"
            value={settings.composition}
            options={COMPOSITION_OPTIONS}
            onChange={(v) => setSettings((c) => ({ ...c, composition: v }))}
          />
          <ColorField
            label="Accent"
            color={settings.params.accent}
            opacity={100}
            onColorChange={(v) => updateParams("accent", v)}
            onOpacityChange={() => {}}
            showPipette={false}
          />
          <SectionButton onClick={handleShuffle}>Shuffle seed</SectionButton>
        </Section>

        {isDither ? (
          <Section title="Dither">
            <SelectField<DitherAlgorithm>
              label="Algorithm"
              value={settings.params.dither.algorithm}
              options={ALGORITHM_OPTIONS}
              onChange={(v) => updateDither("algorithm", v)}
            />
            <SelectField<PixelShape>
              label="Pixel Shape"
              value={settings.params.dither.pixelShape}
              options={PIXEL_SHAPE_OPTIONS}
              onChange={(v) => updateDither("pixelShape", v)}
            />
            <SliderField
              label="Threshold"
              value={Math.round(settings.params.dither.threshold * 100)}
              min={0}
              max={100}
              step={1}
              format={(v) => `${v}%`}
              onChange={(v) => updateDither("threshold", v / 100)}
            />
            <SliderField
              label="Contrast"
              value={Math.round(settings.params.dither.contrast * 100)}
              min={20}
              max={400}
              step={5}
              format={(v) => `${v}%`}
              onChange={(v) => updateDither("contrast", v / 100)}
            />
            <SliderField
              label="Noise"
              value={Math.round(settings.params.dither.noise * 100)}
              min={0}
              max={100}
              step={1}
              format={(v) => `${v}%`}
              onChange={(v) => updateDither("noise", v / 100)}
            />
            <SliderField
              label="Levels"
              value={settings.params.dither.levels}
              min={2}
              max={16}
              step={1}
              onChange={(v) => updateDither("levels", v)}
            />
            <ToggleField
              label="Invert"
              checked={settings.params.dither.invert}
              onCheckedChange={(v) => updateDither("invert", v)}
            />
            <ToggleField
              label="Serpentine"
              checked={settings.params.dither.serpentine}
              onCheckedChange={(v) => updateDither("serpentine", v)}
            />
          </Section>
        ) : null}

        {settings.composition === "grid-dither" ? (
          <>
            <Section title="Dither Colors">
              <ColorField
                label="Light"
                color={settings.params.dither.lightColor}
                opacity={100}
                onColorChange={(v) => updateDither("lightColor", v)}
                onOpacityChange={() => {}}
                showPipette={false}
              />
              <ColorField
                label="Dark"
                color={settings.params.dither.darkColor}
                opacity={100}
                onColorChange={(v) => updateDither("darkColor", v)}
                onOpacityChange={() => {}}
                showPipette={false}
              />
              <SliderField
                label="Accent Threshold"
                value={Math.round(settings.params.dither.accentThreshold * 100)}
                min={0}
                max={100}
                step={1}
                format={(v) => `${v}%`}
                onChange={(v) => updateDither("accentThreshold", v / 100)}
              />
              <SliderField
                label="Accent Density"
                value={Math.round(settings.params.dither.accentDensity * 100)}
                min={0}
                max={100}
                step={1}
                format={(v) => `${v}%`}
                onChange={(v) => updateDither("accentDensity", v / 100)}
              />
            </Section>

            <Section title="Region" defaultOpen={false}>
              <SelectField<DitherRegion>
                label="Region"
                value={settings.params.dither.region}
                options={REGION_OPTIONS}
                onChange={(v) => updateDither("region", v)}
              />
              <SliderField
                label="Region Amount"
                value={Math.round(settings.params.dither.regionAmount * 100)}
                min={0}
                max={100}
                step={1}
                format={(v) => `${v}%`}
                onChange={(v) => updateDither("regionAmount", v / 100)}
              />
              <SliderField
                label="Region Feather"
                value={Math.round(settings.params.dither.regionFeather * 100)}
                min={0}
                max={100}
                step={1}
                format={(v) => `${v}%`}
                onChange={(v) => updateDither("regionFeather", v / 100)}
              />
            </Section>

            <Section title="Background Grid" defaultOpen={false}>
              <ToggleField
                label="Show Grid"
                checked={settings.params.dither.showGrid}
                onCheckedChange={(v) => updateDither("showGrid", v)}
              />
              <SelectField<GridStyle>
                label="Grid Style"
                value={settings.params.dither.gridStyle}
                options={GRID_STYLE_OPTIONS}
                onChange={(v) => updateDither("gridStyle", v)}
              />
              <ColorField
                label="Grid Color"
                color={settings.params.dither.gridColor}
                opacity={Math.round(settings.params.dither.gridOpacity * 100)}
                onColorChange={(v) => updateDither("gridColor", v)}
                onOpacityChange={(v) => updateDither("gridOpacity", v / 100)}
                showPipette={false}
              />
              <SliderField
                label="Grid Pitch"
                value={settings.params.dither.gridPitch}
                min={4}
                max={200}
                step={1}
                format={(v) => `${v}px`}
                onChange={(v) => updateDither("gridPitch", v)}
              />
              <SliderField
                label="Grid Dot Size"
                value={settings.params.dither.gridDotSize}
                min={1}
                max={20}
                step={1}
                format={(v) => `${v}px`}
                onChange={(v) => updateDither("gridDotSize", v)}
              />
            </Section>
          </>
        ) : null}
      </ControlsPanel>
    </ToolShell>
  );
}
