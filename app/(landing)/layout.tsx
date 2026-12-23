import { APP_METADATA } from "@/constants";

export const metadata = {
  title: APP_METADATA.name,
  description: APP_METADATA.description,
};

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <nav className="fixed top-0 w-full border-b border-white/5 bg-[#030205]/80 backdrop-blur-md z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="font-display font-bold text-xl tracking-tight">
            AKSION<span className="text-brand-purple-500">.</span>
          </div>
          <div className="flex gap-4">
            <a href="/sign-in" className="text-sm font-medium text-white/80 hover:text-white transition-colors duration-200 mt-2">Log in</a>
          </div>
        </div>
      </nav>
      {children}
    </>
  );
}
