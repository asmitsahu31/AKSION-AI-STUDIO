import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-full h-full bg-dark-mesh opacity-40 -z-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-brand-gradient-subtle rounded-full blur-[100px] -z-10" />

      <div className="text-center space-y-6 max-w-3xl px-4 z-10">
        <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight">
          Create the impossible with <span className="text-gradient-purple">AKSION</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          The all-in-one AI studio for generating stunning images, videos, and conversational experiences.
        </p>

        <div className="flex items-center justify-center gap-4 pt-4">
          <Link href="/sign-up">
            <Button size="lg" className="bg-brand-purple-600 hover:bg-brand-purple-500 text-white rounded-full px-8 h-12 text-lg">
              Start Creating Free
            </Button>
          </Link>
          <Link href="/sign-in">
            <Button variant="outline" size="lg" className="rounded-full px-8 h-12 text-lg border-white/20 hover:bg-white/5">
              Sign In
            </Button>
          </Link>
        </div>
      </div>
    </main>
  );
}
