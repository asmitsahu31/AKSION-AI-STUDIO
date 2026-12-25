"use client";

import { useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useCredits } from "@/providers/credits-provider";
import type { AssistantOutput, AssistantTask } from "@/lib/assistant";

const TASKS: Record<AssistantTask, { label: string; hint: string; sample: string }> = {
  meeting: {
    label: "Meeting notes",
    hint: "Get a summary, decisions, action items and risks.",
    sample: "Project sync. We agreed to launch the billing portal on 12 January. Priya will finish the payment API by Friday. Rahul will write the regression tests. The bank has not confirmed the test account yet, so the launch may slip.",
  },
  requirements: {
    label: "Requirement to test cases",
    hint: "Get user stories, test cases and open questions.",
    sample: "Customers can reset their password by email. The link must expire after 30 minutes and work only once. After five wrong attempts the account is locked.",
  },
  email: {
    label: "Client email",
    hint: "Turn rough points into a clear email.",
    sample: "Tell the client the data migration is done, two old records failed and we are fixing them, final report comes on Monday, ask them to approve the go-live.",
  },
};
type Result = { [K in AssistantTask]: { task: K; output: AssistantOutput[K] } }[AssistantTask];

const lines = (items: string[]) => items.map((item) => `- ${item}`).join("\n") || "- None";
function toText(r: Result) {
  if (r.task === "email") return `Subject: ${r.output.subject}\n\n${r.output.body}`;
  if (r.task === "meeting") {
    return `Summary\n${r.output.summary}\n\nDecisions\n${lines(r.output.decisions)}\n\nAction items\n${lines(r.output.actionItems.map((a) => `${a.task} (owner: ${a.owner}, due: ${a.due})`))}\n\nRisks\n${lines(r.output.risks)}`;
  }
  return `User stories\n${lines(r.output.userStories)}\n\nTest cases\n${lines(r.output.testCases.map((t) => `${t.title}: ${t.steps.join("; ")}. Expected: ${t.expected}`))}\n\nOpen questions\n${lines(r.output.openQuestions)}`;
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <section>
      <h3 className="mb-2 font-semibold">{title}</h3>
      {items.length ? <ul className="list-disc space-y-1 pl-5 text-sm text-white/80">{items.map((item, i) => <li key={i}>{item}</li>)}</ul> : <p className="text-sm text-muted-foreground">None found in the text.</p>}
    </section>
  );
}

function Table({ head, rows }: { head: string[]; rows: string[][] }) {
  if (!rows.length) return <p className="text-sm text-muted-foreground">None found in the text.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead><tr className="border-b border-white/15">{head.map((h) => <th key={h} className="py-2 pr-4 font-medium text-muted-foreground">{h}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i} className="border-b border-white/5 align-top">{row.map((cell, j) => <td key={j} className="whitespace-pre-line py-2 pr-4 text-white/80">{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Output({ result }: { result: Result }) {
  if (result.task === "email") return <><p className="font-semibold">{result.output.subject}</p><p className="whitespace-pre-line text-sm leading-relaxed text-white/80">{result.output.body}</p></>;
  if (result.task === "meeting") {
    const o = result.output;
    return <>
      <section><h3 className="mb-2 font-semibold">Summary</h3><p className="text-sm leading-relaxed text-white/80">{o.summary}</p></section>
      <Section title="Decisions" items={o.decisions} />
      <section><h3 className="mb-2 font-semibold">Action items</h3><Table head={["Task", "Owner", "Due"]} rows={o.actionItems.map((a) => [a.task, a.owner, a.due])} /></section>
      <Section title="Risks" items={o.risks} />
    </>;
  }
  const o = result.output;
  return <>
    <Section title="User stories" items={o.userStories} />
    <section><h3 className="mb-2 font-semibold">Test cases</h3><Table head={["Case", "Steps", "Expected"]} rows={o.testCases.map((t) => [t.title, t.steps.map((s, i) => `${i + 1}. ${s}`).join("\n"), t.expected])} /></section>
    <Section title="Open questions" items={o.openQuestions} />
  </>;
}

export default function AssistantPage() {
  const [task, setTask] = useState<AssistantTask>("meeting");
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { fetchCredits } = useCredits();

  async function run() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ task, text }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResult(data);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      fetchCredits();
    }
  }

  async function copy() {
    if (!result) return;
    await navigator.clipboard.writeText(toText(result));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Business Assistant</h2>
        <p className="mt-1 text-sm text-muted-foreground">Paste rough text and get a document you can use. Check the result before you share it.</p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Document type">
        {(Object.keys(TASKS) as AssistantTask[]).map((key) => (
          <button key={key} aria-pressed={task === key} disabled={loading} onClick={() => { setTask(key); setResult(null); setError(""); }}
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${task === key ? "border-brand-purple-500 bg-brand-purple-500/20 text-white" : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"}`}>
            {TASKS[key].label}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <Card className="glass-card lg:col-span-2">
          <CardContent className="space-y-4 p-6">
            <label htmlFor="source" className="block text-sm">{TASKS[task].hint}</label>
            <textarea id="source" value={text} onChange={(e) => setText(e.target.value)} maxLength={12000} placeholder="Paste your text here"
              className="h-64 w-full resize-y rounded-lg border border-input bg-background/50 p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-purple-500" />
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={run} disabled={loading || text.trim().length < 20} className="bg-brand-purple-600 hover:bg-brand-purple-500">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{loading ? "Working" : "Create document (1 credit)"}
              </Button>
              <Button variant="ghost" onClick={() => setText(TASKS[task].sample)} disabled={loading}>Use an example</Button>
            </div>
            {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</p>}
          </CardContent>
        </Card>
        <Card className="glass-card lg:col-span-3">
          <CardContent className="space-y-6 p-6" aria-live="polite">
            {result ? <>
              <div className="flex justify-end"><Button variant="outline" size="sm" onClick={copy}>{copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}{copied ? "Copied" : "Copy"}</Button></div>
              <Output result={result} />
            </> : <p className="py-16 text-center text-sm text-muted-foreground">Your document will appear here.</p>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
