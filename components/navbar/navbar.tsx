"use client";

import { usePathname } from "next/navigation";
import { UserButton, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Zap, Menu, Bell, Sparkles } from "lucide-react";
import Link from "next/link";

interface NavbarProps {
  onMenuTrigger?: () => void;
}

export function Navbar({ onMenuTrigger }: NavbarProps) {
  const pathname = usePathname();
  const { user } = useUser();

  // Create page title depending on pathname
  const getPageTitle = () => {
    switch (pathname) {
      case "/dashboard":
        return "Studio Dashboard";
      case "/image-generator":
        return "AI Image Generator";
      case "/video-generator":
        return "AI Video Generator";
      case "/chat":
        return "AI C‍opilot Chat";
      case "/prompts":
        return "Prompt Library";
      case "/history":
        return "Vault History";
      case "/settings":
        return "Studio Settings";
      default:
        return "AKSION Studio";
    }
  };

  return (
    <header className="h-16 border-b border-white/5 bg-[#030205]/60 backdrop-blur-md sticky top-0 flex items-center justify-between px-6 z-20">
      <div className="flex items-center gap-4">
        {/* Toggle mobile sidebar */}
        <button
          onClick={onMenuTrigger}
          className="md:hidden p-1.5 rounded-lg border border-white/5 hover:bg-white/5 text-muted-foreground hover:text-white transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-semibold tracking-tight text-white/90">
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Pro features upgrade action button */}
        <Link href="/pricing" className="hidden sm:block">
          <Button
            size="sm"
            className="bg-brand-gradient hover:opacity-90 text-white rounded-full px-4 h-9 shadow-brand-sm flex items-center gap-1.5 font-medium border-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Upgrade Plan
          </Button>
        </Link>

        {/* Notifications and clerk component */}
        <button className="p-2 rounded-lg border border-white/5 hover:bg-white/5 text-muted-foreground hover:text-white transition-colors">
          <Bell className="w-4 h-4" />
        </button>

        <div className="md:hidden flex items-center">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </header>
  );
}
