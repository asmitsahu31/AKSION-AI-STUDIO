"use client";

import { usePathname } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { Menu } from "lucide-react";

interface NavbarProps {
  onMenuTrigger?: () => void;
}

export function Navbar({ onMenuTrigger }: NavbarProps) {
  const pathname = usePathname();

  // Create page title depending on pathname
  const getPageTitle = () => {
    switch (pathname) {
      case "/dashboard":
        return "Studio Dashboard";
      case "/image-generator":
        return "AI Image Generator";
      case "/video-generator":
        return "Animated Clips";
      case "/chat":
        return "AI Chat";
      case "/prompts":
        return "Prompt Library";
      case "/history":
        return "Vault History";
      case "/voice-generator":
        return "AI Voice Generator";
      case "/assistant":
        return "Business Assistant";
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
        <div className="md:hidden flex items-center">
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>
    </header>
  );
}
