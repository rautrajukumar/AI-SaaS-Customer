"use client";

import {
  MessageSquare,
  TrendingUp,
  Bot,
  Zap,
  InboxIcon,
  LibraryBigIcon,
  Mic,
  CreditCardIcon,
} from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { useEffect, useState } from "react";
import { useOrganization } from "@clerk/nextjs";
import { SidebarTrigger } from "@workspace/ui/components/sidebar";
import { Separator } from "@workspace/ui/components/separator";
import Link from "next/link";

export default function DashboardPage() {
  const { organization, isLoaded } = useOrganization();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const overview = useQuery(
    api.private.analytics.getOverview,
    {}
  );

  const conversations = useQuery(
    api.private.conversations.getMany,
    { paginationOpts: { numItems: 5, cursor: null } }
  );

  if (!isLoaded || !mounted) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto animate-pulse">
            <Bot className="w-6 h-6 text-primary" />
          </div>
          <p className="text-sm text-muted-foreground">Connecting to NexusAI...</p>
        </div>
      </div>
    );
  }

  const orgName = organization?.name ?? "Your Organization";

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <div>
          <h1 className="text-sm font-semibold">Dashboard</h1>
          <p className="text-xs text-muted-foreground">Welcome to {orgName}</p>
        </div>
      </header>

      <div className="p-6 space-y-6">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Conversations"
            value={overview?.totalConversations ?? 0}
            change="+12%"
            changeType="up"
            icon={MessageSquare}
            color="text-blue-600 bg-blue-50 dark:bg-blue-950/50"
          />
          <MetricCard
            title="Active Support"
            value={overview?.activeConversations ?? 0}
            change="+8%"
            changeType="up"
            icon={InboxIcon}
            color="text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50"
          />
          <MetricCard
            title="AI Handled"
            value={overview?.deflectedByAI ?? 0}
            change="+18%"
            changeType="up"
            icon={Zap}
            color="text-amber-600 bg-amber-50 dark:bg-amber-950/50"
          />
          <MetricCard
            title="Knowledge Docs"
            value={overview?.knowledgeBaseFiles ?? 0}
            change="+3%"
            changeType="up"
            icon={LibraryBigIcon}
            color="text-pink-600 bg-pink-50 dark:bg-pink-950/50"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* AI Performance Card */}
          <div className="rounded-xl border bg-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Bot className="w-4 h-4 text-primary" />
              <h3 className="text-sm font-semibold">AI Performance</h3>
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between mb-1.5">
                  <span className="text-xs text-muted-foreground">Automation Rate</span>
                  <span className="text-xs font-semibold">
                    {overview?.totalConversations ? Math.floor((overview.deflectedByAI / overview.totalConversations) * 100) : 0}%
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-1000"
                    style={{ width: `${overview?.totalConversations ? (overview.deflectedByAI / overview.totalConversations) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <QuickStat label="Docs Indexed" value={overview?.knowledgeBaseFiles ?? 0} icon={LibraryBigIcon} />
                <QuickStat label="Active Help" value={overview?.activeConversations ?? 0} icon={Zap} />
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="rounded-xl border bg-card p-5 col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                <h3 className="text-sm font-semibold">Recent Activity</h3>
              </div>
              <span className="text-[10px] text-muted-foreground px-2 py-1 bg-muted rounded-full">
                Live updates
              </span>
            </div>
            <div className="space-y-1 max-h-[320px] overflow-y-auto">
              {conversations?.page?.slice(0, 5).map((conv, i: number) => (
                <Link 
                  key={conv?._id} 
                  href={`/dashboard/conversations/${conv?._id}`}
                  className="block transition-all hover:translate-x-1"
                >
                  <ActivityItem
                    icon={MessageSquare}
                    iconBg={
                      conv?.status === "active"
                        ? "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50"
                        : "text-blue-600 bg-blue-50 dark:bg-blue-950/50"
                    }
                    title={`${conv?.contactSession?.name || "Customer"}`}
                    description={`${conv?.status || "active"} · ${conv?.lastMessage?.text?.slice(0, 40) || "No messages yet"}...`}
                    time={mounted ? getTimeAgo(conv?._creationTime) : ""}
                    delay={i * 80}
                  />
                </Link>
              ))}

              {(!conversations?.page || conversations.page.length === 0) && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No recent activity yet. Conversations will appear here.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border bg-card p-5">
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <Zap className="w-4 h-4 text-primary" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Conversations", icon: InboxIcon, href: "/dashboard/conversations", color: "text-blue-600 bg-blue-50 dark:bg-blue-950/50" },
              { label: "Voice AI", icon: Mic, href: "/dashboard/plugins/vapi", color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50" },
              { label: "Knowledge Base", icon: LibraryBigIcon, href: "/dashboard/files", color: "text-amber-600 bg-amber-50 dark:bg-amber-950/50" },
              { label: "Billing", icon: CreditCardIcon, href: "/dashboard/billing", color: "text-pink-600 bg-pink-50 dark:bg-pink-950/50" },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-accent transition-all duration-200 group cursor-pointer"
              >
                <div className={`w-9 h-9 rounded-lg ${action.color} flex items-center justify-center transition-transform duration-200 group-hover:scale-110`}>
                  <action.icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-medium">{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- Sub-components ---

function MetricCard({
  title, value, change, changeType, icon: Icon, color,
}: {
  title: string; value: string | number; change: string; changeType: "up" | "down";
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-5 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-lg ${color} flex items-center justify-center`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          changeType === "up" ? "text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/50" : "text-rose-700 bg-rose-50 dark:text-rose-400 dark:bg-rose-950/50"
        }`}>
          {change}
        </span>
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground mt-1">{title}</p>
    </div>
  );
}

function QuickStat({ label, value, icon: Icon }: { label: string; value: string | number; icon: React.ElementType; }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
      <Icon className="w-4 h-4 text-muted-foreground" />
      <div>
        <p className="text-lg font-bold">{value}</p>
        <p className="text-[10px] text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function ActivityItem({
  icon: Icon, iconBg, title, description, time, delay,
}: {
  icon: React.ElementType; iconBg: string; title: string; description: string; time: string; delay?: number;
}) {
  return (
    <div 
      className="flex items-start gap-3 p-3 rounded-xl hover:bg-accent/50 transition-colors animate-slide-up"
      style={delay ? { animationDelay: `${delay}ms` } : undefined}
    >
      <div className={`w-8 h-8 rounded-lg ${iconBg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">{description}</p>
      </div>
      <span className="text-[10px] text-muted-foreground whitespace-nowrap mt-1">{time}</span>
    </div>
  );
}

function getTimeAgo(timestamp: number): string {
  if (!timestamp) return "";
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}
