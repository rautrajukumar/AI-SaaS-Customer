import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@workspace/ui/components/resizable";
import { SidebarTrigger } from "@workspace/ui/components/sidebar";
import { Separator } from "@workspace/ui/components/separator";
import { ConversationsPanel } from "../components/conversations-panel";

export const ConversationsLayout = ({
  children
}: { children: React.ReactNode; }) => {
  return (
    <div className="flex h-full flex-col overflow-hidden">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
        <SidebarTrigger className="-ml-1" />
        <Separator orientation="vertical" className="mr-2 h-4" />
        <div className="flex items-center gap-2">
          <h1 className="text-sm font-semibold">Conversations</h1>
        </div>
      </header>
      <ResizablePanelGroup className="flex-1" direction="horizontal">
        <ResizablePanel defaultSize={30} maxSize={40} minSize={20}>
          <ConversationsPanel />
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel className="h-full" defaultSize={70}>
          {children}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};
