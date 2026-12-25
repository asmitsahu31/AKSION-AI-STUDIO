"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type Prompt = { id: string; title: string; prompt: string };

async function send(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

export default function PromptsPage() {
  const [items, setItems] = useState<Prompt[] | null>(null);
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const attempt = async (work: () => Promise<void>) => {
    setError("");
    try { await work(); } catch (e) { setError(e instanceof Error && e.message ? e.message : "Something went wrong."); }
  };
  useEffect(() => { attempt(async () => setItems(await send("/api/prompts"))); }, []);

  const save = () => attempt(async () => {
    const row = await send("/api/prompts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title, prompt }) });
    setItems((old) => [row, ...(old ?? [])]);
    setTitle("");
    setPrompt("");
  });
  const remove = (id: string) => attempt(async () => {
    await send(`/api/prompts/${id}`, { method: "DELETE" });
    setItems((old) => (old ?? []).filter((item) => item.id !== id));
  });
  const shown = (items ?? []).filter((item) => `${item.title} ${item.prompt}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div><h2 className="text-2xl font-bold">Prompt Library</h2><p className="mt-1 text-sm text-muted-foreground">Save prompts that work well and use them again.</p></div>
      <Card className="glass-card"><CardContent className="p-6">
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <Input aria-label="Title" placeholder="Title" value={title} maxLength={100} onChange={(e) => setTitle(e.target.value)} />
          <textarea aria-label="Prompt" placeholder="Prompt" value={prompt} maxLength={2000} onChange={(e) => setPrompt(e.target.value)} className="h-24 w-full rounded-lg border border-input bg-background/50 p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple-500" />
          <Button type="submit" disabled={!title.trim() || !prompt.trim()} className="bg-brand-purple-600 hover:bg-brand-purple-500">Save prompt</Button>
        </form>
      </CardContent></Card>
      {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
      {items && items.length > 0 && <Input aria-label="Search prompts" placeholder="Search your prompts" value={search} onChange={(e) => setSearch(e.target.value)} />}
      {items === null ? !error && <p className="text-sm text-muted-foreground">Loading</p>
        : shown.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">{items.length ? "No prompts match your search." : "No saved prompts yet. Add your first one above."}</p>
        : <ul className="divide-y divide-white/10">{shown.map((item) => (
          <li key={item.id} className="flex items-start justify-between gap-4 py-4">
            <div className="min-w-0"><p className="font-semibold">{item.title}</p><p className="mt-1 break-words text-sm text-muted-foreground">{item.prompt}</p></div>
            <div className="flex shrink-0 gap-2">
              <Button asChild size="sm" variant="outline"><Link href={`/image-generator?prompt=${encodeURIComponent(item.prompt)}`}>Use</Link></Button>
              <Button size="icon" variant="ghost" aria-label={`Delete ${item.title}`} onClick={() => remove(item.id)}><Trash2 className="h-4 w-4" /></Button>
            </div>
          </li>))}</ul>}
    </div>
  );
}
