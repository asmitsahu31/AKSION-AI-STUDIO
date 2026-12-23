export const APP_METADATA = {
  name: "AKSION AI Studio",
  description: "Next-generation AI generation platform for images, videos, and conversational chat.",
  url: "https://aksion.ai",
};

export const NAV_LINKS = [
  { label: "Dashboard", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "AI Image Generator", href: "/image-generator", icon: "Image" },
  { label: "AI Video Generator", href: "/video-generator", icon: "Video" },
  { label: "AI Voice Generator", href: "/voice-generator", icon: "Mic" },
  { label: "AI Chat", href: "/chat", icon: "MessageSquare" },
  { label: "Prompt Library", href: "/prompts", icon: "BookOpen" },
  { label: "History", href: "/history", icon: "History" },
  { label: "Settings", href: "/settings", icon: "Settings" },
];

export const PRICING_PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    description: "Get started with basic AI tools.",
    features: [
      "10 free monthly credits",
      "Standard quality image generation",
      "Standard quality video generation (up to 2s)",
      "Access to basic AI chat",
      "Save generations history (up to 30 days)",
    ],
  },
  {
    id: "pro",
    name: "Pro Creator",
    price: "$29",
    period: "/month",
    description: "Perfect for active content creators.",
    features: [
      "500 monthly credits",
      "Ultra-HD image generation (FLUX.1)",
      "Vibrant video generation (up to 5s at 1080p)",
      "Priority streaming AI chat & web search",
      "Unlimited generation history",
      "Commercial usage license",
    ],
    popular: true,
  },
  {
    id: "studio",
    name: "Studio Elite",
    price: "$99",
    period: "/month",
    description: "For agencies and businesses.",
    features: [
      "2000 monthly credits",
      "Faster generation speeds",
      "Full API access",
      "Dedicated account helper",
      "Early access to new features",
    ],
  },
];
