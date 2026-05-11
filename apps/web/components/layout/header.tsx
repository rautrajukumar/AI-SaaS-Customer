"use client";

import { Bell, Search } from "lucide-react";
import { useState } from "react";

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="h-16 border-b border-border bg-card/50 backdrop-blur-xl flex items-center justify-between px-6 sticky top-0 z-30">
      <div>
        <h2 className="text-lg font-bold font-heading">{title}</h2>
        {subtitle && (
          <p className="text-xs text-muted-foreground -mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <div
          className={`flex items-center transition-all duration-300 ${
            searchOpen
              ? "w-64 bg-muted/50 border border-border rounded-xl px-3"
              : "w-9"
          }`}
        >
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
          {searchOpen && (
            <input
              type="text"
              placeholder="Search conversations, calls..."
              className="flex-1 bg-transparent text-sm outline-none py-2 text-foreground placeholder:text-muted-foreground animate-fade-in"
              autoFocus
            />
          )}
        </div>

        {/* Notifications */}
        <button className="relative w-9 h-9 flex items-center justify-center rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full animate-pulse-soft" />
        </button>

        {/* Live indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 border border-success/20">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-success opacity-75 animate-ping" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
          </span>
          <span className="text-[11px] font-medium text-success">Live</span>
        </div>
      </div>
    </header>
  );
}
