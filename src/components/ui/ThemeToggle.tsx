"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-muted transition-colors border border-transparent text-muted-foreground">
        <div className="w-5 h-5 animate-pulse rounded-full bg-muted-foreground/20" />
      </button>
    );
  }

  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="relative flex items-center justify-center w-10 h-10 rounded-full hover:bg-muted transition-all duration-300 border border-transparent hover:border-border text-muted-foreground hover:text-foreground group"
      aria-label="Toggle theme"
    >
      <div className="relative w-5 h-5 flex items-center justify-center overflow-hidden">
        <Sun className="absolute w-5 h-5 transition-all duration-500 will-change-transform dark:-rotate-90 dark:opacity-0 dark:scale-0 rotate-0 opacity-100 scale-100" />
        <Moon className="absolute w-5 h-5 transition-all duration-500 will-change-transform rotate-90 opacity-0 scale-0 dark:rotate-0 dark:opacity-100 dark:scale-100" />
      </div>
    </button>
  );
}
