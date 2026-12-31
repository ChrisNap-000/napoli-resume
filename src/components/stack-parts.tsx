import { Card } from "@/components/card";
import { Icon } from "@/components/icon";
import { REPO, type Layer } from "@/lib/stack";

export function Notes({ notes }: { notes: { title: string; body: string }[] }) {
  return (
    <dl className="grid gap-x-10 gap-y-6 md:grid-cols-2">
      {notes.map((n) => (
        <div key={n.title}><dt className="font-medium">{n.title}</dt><dd className="mt-1 text-sm leading-relaxed text-muted">{n.body}</dd></div>
      ))}
    </dl>
  );
}

export function LayerTools({ layer }: { layer: Layer }) {
  return <Card title="Tools"><Notes notes={layer.tools} /></Card>;
}

export function LayerFiles({ layer }: { layer: Layer }) {
  return (
    <Card title="See it in the code">
      <ul className="space-y-2">
        {layer.files.map((file) => (
          <li key={file}>
            <a href={`${REPO}/blob/main/${file}`} className="inline-flex items-center gap-1.5 font-mono text-[13px] break-all text-accent hover:underline">
              {file}<Icon name="external" className="size-4" />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
