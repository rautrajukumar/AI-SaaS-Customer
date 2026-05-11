import { ArrowLeftIcon, MicIcon, MicOffIcon, AlertCircleIcon } from "lucide-react";
import { Button } from "@workspace/ui/components/button";
import {
  AIConversation,
  AIConversationContent,
  AIConversationScrollButton,
} from "@workspace/ui/components/ai/conversation";
import {
  AIMessage,
  AIMessageContent,
} from "@workspace/ui/components/ai/message";
import { useVapi } from "@/modules/widget/hooks/use-vapi";
import { WidgetHeader } from "@/modules/widget/ui/components/widget-header";
import { useSetAtom } from "jotai";
import { screenAtom } from "../../atoms/widget-atoms";
import { cn } from "@workspace/ui/lib/utils";

export const WidgetVoiceScreen = () => {
  const setScreen = useSetAtom(screenAtom);
  const {
    isConnected,
    isSpeaking,
    transcript,
    startCall,
    endCall,
    isConnecting,
    // FIX: Consume error from hook — was being silently dropped before
    error,
  } = useVapi();

  return (
    <>
      <WidgetHeader>
        <div className="flex items-center gap-x-2">
          <Button
            variant="transparent"
            size="icon"
            onClick={() => setScreen("selection")}
            // FIX: Prevent navigating away mid-call
            disabled={isConnecting}
          >
            <ArrowLeftIcon />
          </Button>
          <p>Voice Chat</p>
        </div>
      </WidgetHeader>

      {/* FIX: Error state — was never rendered, user saw nothing on failure */}
      {error && (
        <div className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircleIcon className="mt-0.5 size-4 shrink-0" />
          <div className="flex flex-col gap-1">
            <p className="font-medium">Connection Failed</p>
            <p className="text-xs opacity-80">{error.message}</p>
          </div>
        </div>
      )}

      {transcript.length > 0 ? (
        <AIConversation className="h-full">
          <AIConversationContent>
            {transcript.map((message, index) => (
              <AIMessage
                from={message.role}
                key={`${message.role}-${index}-${message.text}`}
              >
                <AIMessageContent>{message.text}</AIMessageContent>
              </AIMessage>
            ))}
          </AIConversationContent>
          <AIConversationScrollButton />
        </AIConversation>
      ) : (
        <div className="flex flex-1 h-full flex-col items-center justify-center gap-y-4">
          <div className={cn(
            "flex items-center justify-center rounded-full border bg-white p-3 transition-all",
            // FIX: Visual feedback during connecting state
            isConnecting && "animate-pulse border-primary",
          )}>
            <MicIcon className={cn(
              "size-6 text-muted-foreground transition-colors",
              isConnecting && "text-primary",
            )} />
          </div>
          <p className="text-muted-foreground text-sm">
            {/* FIX: Contextual empty state message based on status */}
            {isConnecting
              ? "Connecting to voice assistant..."
              : "Transcript will appear here"}
          </p>
        </div>
      )}

      <div className="border-t bg-background p-4">
        <div className="flex flex-col items-center gap-y-4">
          {isConnected && (
            <div className="flex items-center gap-x-2">
              <div className={cn(
                "size-4 rounded-full transition-colors",
                isSpeaking ? "animate-pulse bg-red-500" : "bg-green-500"
              )} />
              <span className="text-muted-foreground text-sm">
                {isSpeaking ? "Assistant Speaking..." : "Listening..."}
              </span>
            </div>
          )}

          <div className="flex w-full justify-center">
            {isConnected ? (
              <Button
                className="w-full"
                size="lg"
                variant="destructive"
                onClick={() => endCall()}
              >
                <MicOffIcon />
                End call
              </Button>
            ) : (
              <Button
                className="w-full"
                // FIX: Was only disabled during isConnecting — now also
                // shows a loading label so user knows something is happening
                disabled={isConnecting}
                size="lg"
                onClick={() => startCall()}
              >
                <MicIcon />
                {isConnecting ? "Connecting..." : "Start call"}
              </Button>
            )}
          </div>

          {/* FIX: Retry button after error */}
          {error && !isConnected && !isConnecting && (
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground"
              onClick={() => startCall()}
            >
              Try again
            </Button>
          )}
        </div>
      </div>
    </>
  );
};
