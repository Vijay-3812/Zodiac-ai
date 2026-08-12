import { Link } from "@tanstack/react-router";
import { GitBranch } from "lucide-react";

import { ZodiacWordmark } from "@/components/ZodiacMark";

export function Header() {
  return (
    <header className="animate-rise sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur">
      <div className="mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 sm:flex sm:justify-between">
        <Link to="/" className="tactile min-w-0">
          <ZodiacWordmark />
        </Link>
        <nav className="flex items-center gap-1 text-sm">
          <Link
            to="/chat"
            className="tactile rounded-md px-3 py-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
            activeProps={{ className: "text-primary" }}
          >
            Chat
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="tactile group flex items-center gap-1.5 rounded-md px-3 py-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <GitBranch className="h-4 w-4 transition-transform duration-500 ease-out group-hover:rotate-12" />
            <span className="hidden sm:inline">GitHub</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
