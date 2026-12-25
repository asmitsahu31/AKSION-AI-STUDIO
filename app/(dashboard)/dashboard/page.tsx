import { currentUser } from "@clerk/nextjs/server";
import { count, eq } from "drizzle-orm";
import { Briefcase, Image as ImageIcon, MessageSquare, Mic, Video } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { generations, promptLibrary, users } from "@/db/schema";
import { STARTING_CREDITS } from "@/lib/credits";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

const TOOLS = [
  { title: "Business Assistant", text: "Meeting notes, requirements and emails", icon: Briefcase, href: "/assistant" },
  { title: "AI Images", text: "Create an image from a description", icon: ImageIcon, href: "/image-generator" },
  { title: "Animated Clips", text: "Add camera movement to an AI image", icon: Video, href: "/video-generator" },
  { title: "AI Voice", text: "Turn text into speech", icon: Mic, href: "/voice-generator" },
  { title: "AI Chat", text: "Ask questions and plan ideas", icon: MessageSquare, href: "/chat" },
];

export default async function DashboardPage() {
  const user = await currentUser();
  if (!user) redirect("/sign-in");
  const [[account], [made], [saved]] = await Promise.all([
    db.select({ credits: users.credits }).from(users).where(eq(users.id, user.id)),
    db.select({ total: count() }).from(generations).where(eq(generations.userId, user.id)),
    db.select({ total: count() }).from(promptLibrary).where(eq(promptLibrary.userId, user.id)),
  ]);
  const stats = [
    { label: "Credits left", value: account?.credits ?? STARTING_CREDITS },
    { label: "Items created", value: made?.total ?? 0 },
    { label: "Saved prompts", value: saved?.total ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <h2 className="font-display text-3xl font-bold">Welcome back, {user.firstName || "Creator"}</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass-card">
            <CardContent className="p-6">
              <p className="text-sm text-muted-foreground">{stat.label}</p>
              <p className="mt-2 text-3xl font-bold tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      <section>
        <h3 className="mb-4 text-xl font-bold">What do you want to make?</h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map(({ title, text, icon: Icon, href }) => (
            <Link key={href} href={href} className="flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-5 transition-colors hover:border-brand-purple-500/50 hover:bg-white/10">
              <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-purple-400" aria-hidden />
              <span><span className="block font-semibold">{title}</span><span className="mt-1 block text-sm text-muted-foreground">{text}</span></span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
