import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import { Inter, Syne } from "next/font/google";
import { ThemeProvider } from "@/providers/theme-provider";
import { CreditsProvider } from "@/providers/credits-provider";
import "@/app/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  weight: ["700", "800"],
});

export const metadata: Metadata = {
  title: "AKSION AI Studio - Advanced Generation Hub",
  description: "Generate high-fidelity AI images, videos, and chat streaming with a custom built dashboard & tool set.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.variable} ${syne.variable} font-sans antialiased bg-[#030205] text-[#F3F0F5] min-h-screen selection:bg-purple-500/30`}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            forcedTheme="dark"
            disableTransitionOnChange
          >
            <CreditsProvider>
              {children}
            </CreditsProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
