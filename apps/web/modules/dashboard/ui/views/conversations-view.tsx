import Link from "next/link";
import { MessageSquarePlusIcon, SparklesIcon } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import { SidebarTrigger } from "@workspace/ui/components/sidebar";

export const ConversationsView = () => {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 items-center border-b bg-background px-4">
        <SidebarTrigger />
      </header>
      <div className="flex flex-1 flex-col items-center justify-center bg-muted/30 p-8 text-center animate-fade-in">
        <div className="relative mb-6">
        <div className="absolute -inset-4 rounded-full bg-primary/20 blur-2xl animate-pulse-soft" />
        <div className="relative flex size-20 items-center justify-center rounded-2xl border bg-background shadow-xl">
          <MessageSquarePlusIcon className="size-10 text-primary" />
        </div>
        <div className="absolute -right-2 -top-2 rounded-full bg-primary p-1 text-white shadow-lg">
          <SparklesIcon className="size-4" />
        </div>
      </div>
      
      <h2 className="text-2xl font-bold tracking-tight">No conversation selected</h2>
      <p className="mt-2 max-w-[320px] text-muted-foreground">
        Select a conversation from the sidebar to view transcripts, manage status, or take over from AI.
      </p>

      <div className="mt-8 flex flex-col gap-3">
        <Button asChild variant="outline">
          <Link href="/dashboard/customization">
            Configure Chat Widget
          </Link>
        </Button>
        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-medium">
          Powered by NexusAI Echo
        </p>
      </div>
    </div>
    </div>
  );
};
