import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Property Bot",
  description: "Property listings management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <ThemeProvider>
        <header className="border-b border-border bg-background">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
            <div className="flex items-center gap-8">
              <a href="/" className="text-sm font-semibold tracking-tight">
                Property Bot
              </a>
              <nav className="flex items-center gap-1">
                <a
                  href="/properties"
                  className="rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  Properties
                </a>
              </nav>
            </div>
            <ThemeToggle />
          </div>
        </header>
        <main className="flex-1">{children}</main>
        </ThemeProvider>
      </body>
    </html>
  );
}
