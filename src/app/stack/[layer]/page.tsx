import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card } from "@/components/card";
import { LayerFiles, LayerTools, Notes } from "@/components/stack-parts";
import { layers } from "@/lib/stack";

type Props = PageProps<"/stack/[layer]">;

export const dynamicParams = false;

// The database layer has its own page, next to this folder.
export const generateStaticParams = () => layers.filter((l) => l.slug !== "database").map((l) => ({ layer: l.slug }));

async function find(params: Props["params"]) {
  const { layer: slug } = await params;
  return layers.find((l) => l.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const layer = await find(params);
  return { title: `${layer.title} layer`, description: layer.summary };
}

export default async function LayerPage({ params }: Props) {
  const layer = await find(params);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{layer.title}</h1>
        <p className="mt-1 max-w-[65ch] text-muted">{layer.summary}</p>
      </div>
      <LayerTools layer={layer} />
      <Card title="How it works here"><Notes notes={layer.notes} /></Card>
      <LayerFiles layer={layer} />
    </div>
  );
}
