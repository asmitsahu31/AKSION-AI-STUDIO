"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/constants";
import * as Icons from "lucide-react";
import { UserButton, useUser } from "@clerk/nextjs";
import { useCredits } from "@/providers/credits-provider";

export function Sidebar() {
  const pathname = usePathname();
  const { user } = useUser();
  const { credits } = useCredits();

  const getIcon = (iconName: string) => {
    const IconComponent = (Icons as any)[iconName];
    return IconComponent ? <IconComponent className="w-5 h-5" /> : null;
  };

  return (
    <aside className="w-64 border-r border-white/5 bg-[#08070b]/60 backdrop-blur-xl h-screen sticky top-0 flex flex-col justify-between p-4 z-30">
      <div className="space-y-6">
        {/* Branding header */}
        <div className="flex items-center gap-2 px-2 py-1">
          <div className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center font-display font-bold text-white text-lg shadow-brand-sm">
            A
          </div>
          <span className="font-display font-bold text-xl tracking-tight">
            AKSION<span className="text-brand-purple-500">.</span>
          </span>
        </div>

        {/* User Credit Balance box */}
        <div className="mx-2 p-3 bg-brand-gradient-subtle rounded-xl border border-brand-purple-500/10 space-y-2">
          <div className="flex items-center justify-between text-xs text-brand-purple-300">
            <span>Credit Balance</span>
            <Icons.Zap className="w-3.5 h-3.5 fill-brand-purple-400 text-brand-purple-400" />
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl font-bold font-mono">{credits}</span>
            <span className="text-xs text-muted-foreground">Credits</span>
          </div>
          <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
            <div className="bg-brand-gradient h-full" style={{ width: `${Math.min(100, Math.max(0, (credits / 10) * 100))}%` }} />
          </div>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200",
                  isActive
                    ? "bg-brand-purple-500/10 text-brand-purple-300 border border-brand-purple-500/20"
                    : "text-muted-foreground hover:bg-white/5 hover:text-white"
                )}
              >
                {getIcon(link.icon)}
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer User Info */}
      <div className="border-t border-white/5 pt-4 flex items-center justify-between px-2">
        <div className="flex items-center gap-3 min-w-0">
          <UserButton afterSignOutUrl="/" />
          <div className="text-left min-w-0">
            <p className="text-sm font-semibold truncate text-white/90">
              {user?.firstName || "Creator"}
            </p>
            <p className="text-xs text-muted-foreground truncate">
              {user?.primaryEmailAddress?.emailAddress || "creator@aksion.ai"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
