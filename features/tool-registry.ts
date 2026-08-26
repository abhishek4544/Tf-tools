export type ToolDefinition = {
  id: string;
  label: string;
  description: string;
  href: string;
};

/**
 * The single source of truth for tools available in Potatoo Tool.
 * Add a definition here and a matching route implementation to introduce a
 * future tool without changing the shared layout.
 */
export const tools: readonly ToolDefinition[] = [
  {
    id: "transition",
    label: "Transition",
    description: "Tune the pixel page-transition and preview it on a mock site.",
    href: "/tools/transition",
  },
  {
    id: "background-dither",
    label: "Background Dither",
    description: "Ordered-dither cursor blob over a solid backdrop.",
    href: "/tools/background-dither",
  },
  {
    id: "asset-effects",
    label: "Asset Effects",
    description: "Compose brand-consistent blog / social assets from an image.",
    href: "/tools/asset-effects",
  },
];

export const defaultTool = tools[0];

export function getTool(id: string) {
  return tools.find((tool) => tool.id === id);
}
