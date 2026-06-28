import "./globals.css";
import React from "react";
import { ThemeProvider, ThemeToggle } from "../components/ThemeProvider";

export const metadata = {
  title: "TriplAI — Group Availability Planner",
  description: "Find the best dates for everyone in your group.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <ThemeProvider>
          <header className="sticky top-0 z-50 border-b border-[rgb(var(--color-border))] bg-[rgb(var(--color-surface))]/70 backdrop-blur-lg">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ThemeToggle />
              </div>
            </div>
          </header>
          <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
            {children}
          </main>
          <footer className="border-t border-[rgb(var(--color-border))] py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center text-sm text-[rgb(var(--color-text-secondary))]">
              TriplAI — Find the best dates for everyone
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}