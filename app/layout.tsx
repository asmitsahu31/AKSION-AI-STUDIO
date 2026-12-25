import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/syne";
import { ThemeProvider } from "@/providers/theme-provider";
import { CreditsProvider } from "@/providers/credits-provider";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "AKSION AI Studio - Advanced Generation Hub",
  description: "Create AI images, animated clips and speech, and turn meeting notes or requirements into structured documents.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`font-sans antialiased bg-[#030205] text-[#F3F0F5] min-h-screen selection:bg-purple-500/30`}>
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
