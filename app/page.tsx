import Link from "next/link";
import { ArrowRight, Briefcase, Image as ImageIcon, MessageSquare, Mic, Video } from "lucide-react";
import { Button } from "@/components/ui/button";

const FEATURES = [
  { title: "Business Assistant", text: "Turn meeting notes into decisions and action items, requirements into test cases, and rough points into a clear email.", icon: Briefcase },
  { title: "AI Images", text: "Describe a scene and choose the size, quality and style.", icon: ImageIcon },
  { title: "Animated Clips", text: "Add camera movement to an AI image and save it as a short clip.", icon: Video },
  { title: "AI Voice", text: "Turn text into speech with six voices and adjustable speed.", icon: Mic },
  { title: "AI Chat", text: "Ask questions, plan ideas and improve your prompts.", icon: MessageSquare },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#030205] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <span className="font-display text-xl font-bold sm:text-2xl">AKSION AI Studio</span>
          <nav className="flex items-center gap-2 sm:gap-4">
            <Link href="/sign-in" className="px-2 py-2 text-sm text-white/80 hover:text-white">Sign in</Link>
            <Button asChild className="bg-brand-purple-600 hover:bg-brand-purple-500"><Link href="/sign-up">Sign up</Link></Button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pb-20">
        <section className="max-w-3xl py-16 md:py-24">
          <h1 className="font-display text-4xl font-bold leading-tight md:text-6xl">Create media and business documents in one place</h1>
          <p className="mt-6 text-lg text-white/70">AKSION AI Studio makes images, short clips and speech from text, and turns messy notes into documents your team can use.</p>
          <Button asChild size="lg" className="mt-8 bg-brand-purple-600 hover:bg-brand-purple-500">
            <Link href="/dashboard">Open the studio <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
          <p className="mt-3 text-sm text-white/60">New accounts start with 10 free credits.</p>
        </section>
        <section aria-label="Features" className="grid gap-x-10 gap-y-8 border-t border-white/10 pt-12 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ title, text, icon: Icon }) => (
            <div key={title}>
              <Icon className="h-6 w-6 text-brand-purple-400" aria-hidden />
              <h2 className="mt-3 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-sm leading-relaxed text-white/70">{text}</p>
            </div>
          ))}
        </section>
      </main>
      <footer className="border-t border-white/10 py-6 text-center text-sm text-white/60">Built by Asmit Kumar Sahu</footer>
    </div>
  );
}
