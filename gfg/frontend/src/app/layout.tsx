"use client";

import { useStore } from "@/store/useStore";
import { useEffect } from "react";
import { cn } from "@/lib/utils";
import "./globals.css";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { theme } = useStore();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <html lang="en">
      <body className={cn("min-h-screen bg-background text-foreground transition-colors duration-300", theme)}>
        {children}
      </body>
    </html>
  );
}
