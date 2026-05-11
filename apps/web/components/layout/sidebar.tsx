"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  MessageSquare,
  Phone,
  BarChart3,
  Settings,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  BookOpen,
} from "lucide-react";
import { useState } from "react";
import { UserButton } from "@clerk/nextjs";

const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    label: "Conversations",
    href: "/dashboard/conversations",
    icon: MessageSquare,
    gradient: "from-violet-500 to-purple-500",
    badge: "5",
  },
  {
    label: "Phone Calls",
    href: "/dashboard/phone-calls",
    icon: Phone,
    gradient: "from-emerald-500 to-teal-500",
    badge: "1",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics",
    icon: BarChart3,
    gradient: "from-amber-500 to-orange-500",
  },
  {
    label: "Knowledge Base",
    href: "/dashboard/knowledge",
    icon: BookOpen,
    gradient: "from-pink-500 to-rose-500",
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    gradient: "from-slate-400 to-slate-500",
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-40
        ${collapsed ? "w-[72px]" : "w-[260px]"}
        bg-card/50 backdrop-blur-xl border-r border-border
        flex flex-col transition-all duration-300 ease-in-out`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b border-border">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/25">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="animate-fade-in">
              <h1 className="text-base font-bold font-heading tracking-tight">
                NexusAI
              </h1>
              <p className="text-[10px] text-muted-foreground -mt-0.5">
                Customer Support Platform
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto scrollbar-thin">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname?.startsWith(item.href));
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 relative
                ${
                  isActive
                    ? "bg-primary/10 text-primary shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                }
              `}
              title={collapsed ? item.label : undefined}
            >
              <div
                className={`flex items-center justify-center w-8 h-8 rounded-lg transition-all duration-200 flex-shrink-0
                  ${
                    isActive
                      ? `bg-gradient-to-br ${item.gradient} shadow-lg`
                      : "bg-muted group-hover:bg-muted"
                  }
                `}
              >
                <Icon
                  className={`w-4 h-4 ${isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground"}`}
                />
              </div>

              {!collapsed && (
                <>
                  <span className="animate-fade-in truncate">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full animate-fade-in">
                      {item.badge}
                    </span>
                  )}
                </>
              )}

              {collapsed && item.badge && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[9px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="border-t border-border p-3 space-y-2">
        {/* User card using Clerk */}
        <div
          className={`flex items-center gap-3 p-2 rounded-xl bg-muted/50 ${collapsed ? "justify-center" : "pl-3"}`}
        >
          <UserButton appearance={{ elements: { userButtonAvatarBox: "w-8 h-8" } }} />
          {!collapsed && (
            <div className="flex-1 min-w-0 animate-fade-in pl-1">
              <p className="text-xs font-semibold truncate">My Account</p>
              <p className="text-[10px] text-muted-foreground truncate">
                Manage Profile
              </p>
            </div>
          )}
        </div>

        {/* Collapse button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
