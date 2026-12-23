"use client";

import { useUser } from "@clerk/nextjs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Sparkles,
  Image,
  Video,
  MessageSquare,
  ArrowRight,
  TrendingUp,
  History,
  Zap,
  Star,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const { user } = useUser();

  const QUICK_ACTIONS = [
    {
      title: "AI Image Studio",
      description: "Convert ideas into stunning photorealistic FLUX generations.",
      icon: Image,
      href: "/image-generator",
      color: "from-purple-500/10 to-indigo-500/10 border-purple-500/20 hover:border-purple-500/40 text-purple-400",
    },
    {
      title: "Cinematic Video",
      description: "Generate camera-guided cinematic scenes in up to 1080p.",
      icon: Video,
      href: "/video-generator",
      color: "from-blue-500/10 to-cyan-500/10 border-blue-500/20 hover:border-blue-500/40 text-blue-400",
    },
    {
      title: "Assistant Chat",
      description: "Brainstorm prompts, code, and search using web-connected models.",
      icon: MessageSquare,
      href: "/chat",
      color: "from-cyan-500/10 to-teal-500/10 border-cyan-500/20 hover:border-cyan-500/40 text-cyan-400",
    },
  ];

  const STATISTICS = [
    { label: "Remaining Credits", value: "10 / 10", icon: Zap, detail: "Resets on next cycle" },
    { label: "Total Generations", value: "0", icon: History, detail: "All-time creations" },
    { label: "Bookmarked Prompts", value: "0", icon: Star, detail: "Saved prompt designs" },
  ];

  return (
    <div className="space-y-8">
      {/* User Greeting Hero block */}
      <div className="p-8 rounded-2xl border border-white/5 bg-brand-gradient-subtle flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[400px] h-[200px] rounded-full" style={{background: "radial-gradient(circle, rgba(168,85,247,0.1) 0%, transparent 70%)"}} />
        <div className="space-y-2 relative z-10">
          <h2 className="text-3xl font-display font-bold tracking-tight">
            Welcome Back, <span className="text-gradient">{user?.firstName || "Creator"}</span>
          </h2>
          <p className="text-muted-foreground text-sm max-w-xl">
            You are currently on the Free Tier plan. Explore your credits and start spawning state-of-the-art AI content today.
          </p>
        </div>
        <Link href="/image-generator" className="relative z-10">
          <Button className="bg-[#f3eff5] text-[rgb(3,2,5)] hover:bg-[#eae6ec] font-semibold rounded-xl flex items-center gap-2 pr-5">
            <Sparkles className="w-4 h-4 fill-indigo-600 text-indigo-600" />
            Launch AI Image Studio
          </Button>
        </Link>
      </div>

      {/* Statistics Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {STATISTICS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="glass-card">
              <CardContent className="p-6 flex items-start justify-between">
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{stat.label}</p>
                  <p className="text-3xl font-bold font-mono tracking-tight">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.detail}</p>
                </div>
                <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-brand-purple-300">
                  <Icon className="w-5 h-5" />
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions Grid */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold tracking-tight px-1 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-brand-purple-400" />
          Quick Creation Actions
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {QUICK_ACTIONS.map((action, i) => {
            const Icon = action.icon;
            return (
              <Link key={i} href={action.href}>
                <Card className={`bg-gradient-to-br ${action.color} border transition-all duration-300 hover:scale-[1.02] c‍ursor-pointer h-full relative overflow-hidden group`}>
                  <CardContent className="p-6 space-y-4 flex flex-col justify-between h-full">
                    <div className="space-y-3">
                      <div className="p-3 bg-white/5 border border-white/5 w-fit rounded-xl">
                        <Icon className="w-6 h-6" />
                      </div>
                      <h4 className="text-lg font-bold tracking-tight text-white/90 group-hover:text-white">{action.title}</h4>
                      <p className="text-xs text-muted-foreground/80 leading-relaxed font-light">{action.description}</p>
                    </div>
                    <div className="pt-2 flex items-center gap-1 text-xs font-semibold text-white/40 group-hover:text-white transition-colors duration-200">
                      Access Workspace
                      <ArrowRight className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform" />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Generations Feed (Empty State placeholder) */}
      <div className="border border-white/5 rounded-2xl bg-[#08070b]/40 p-12 text-center max-w-4xl mx-auto space-y-4">
        <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/5 flex items-center justify-center mx-auto text-muted-foreground">
          <History className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="font-semibold text-white/80">No creations found</h4>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto">
            You haven't generated any AI images or videos yet in this session. Start by writing your first prompt.
          </p>
        </div>
        <Link href="/image-generator" className="inline-block pt-1">
          <Button variant="outline" size="sm" className="rounded-xl border-white/10 hover:bg-white/5 text-xs text-white/90">
            Create Your First Design
          </Button>
        </Link>
      </div>
    </div>
  );
}
