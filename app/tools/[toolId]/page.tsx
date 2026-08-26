import { notFound } from "next/navigation";
import { AssetEffectsTool } from "@/features/asset-effects/asset-effects-tool";
import { BackgroundDitherTool } from "@/features/background-dither/background-dither-tool";
import { TransitionTool } from "@/features/transition/transition-tool";
import { getTool, tools } from "@/features/tool-registry";

type ToolPageProps = {
  params: Promise<{ toolId: string }>;
};

export function generateStaticParams() {
  return tools.map((tool) => ({ toolId: tool.id }));
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { toolId } = await params;
  const tool = getTool(toolId);

  if (!tool) notFound();

  switch (tool.id) {
    case "transition":
      return <TransitionTool />;
    case "background-dither":
      return <BackgroundDitherTool />;
    case "asset-effects":
      return <AssetEffectsTool />;
  }
}
