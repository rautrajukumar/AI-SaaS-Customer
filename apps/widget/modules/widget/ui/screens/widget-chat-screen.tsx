"use client";

import { AISuggestion, AISuggestions } from "@workspace/ui/components/ai/suggestion";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { useThreadMessages, toUIMessages } from "@convex-dev/agent/react";
import { WidgetHeader } from "@/modules/widget/ui/components/widget-header";
import { Button } from "@workspace/ui/components/button";
import { useAtomValue, useSetAtom } from "jotai";
import { ArrowLeftIcon, MenuIcon, AlertCircleIcon } from "lucide-react";
import { DicebearAvatar } from "@workspace/ui/components/dicebear-avatar";
import { useInfiniteScroll } from "@workspace/ui/hooks/use-infinite-scroll";
import { InfiniteScrollTrigger } from "@workspace/ui/components/infinite-scroll-trigger";
import {
  contactSessionIdAtomFamily,
  conversationIdAtom,
  organizationIdAtom,
  screenAtom,
  widgetSettingsAtom,
} from "../../atoms/widget-atoms";
import { useAction, useQuery } from "convex/react";
import { api } from "@workspace/backend/_generated/api";
import { Form, FormField } from "@workspace/ui/components/form";
import {
  AIConversation,
  AIConversationContent,
  AIConversationScrollButton,
} from "@workspace/ui/components/ai/conversation";
import {
  AIInput,
  AIInputSubmit,
  AIInputTextarea,
  AIInputToolbar,
  AIInputTools,
} from "@workspace/ui/components/ai/input";
import {
  AIMessage,
  AIMessageContent,
} from "@workspace/ui/components/ai/message";
import { AIResponse } from "@workspace/ui/components/ai/response";
import { useMemo, useState } from "react";

const formSchema = z.object({
  message: z.string().min(1, "Message is required"),
});

export const WidgetChatScreen = () => {
  const setScreen = useSetAtom(screenAtom);
  const setConversationId = useSetAtom(conversationIdAtom);

  const widgetSettings = useAtomValue(widgetSettingsAtom);
  const conversationId = useAtomValue(conversationIdAtom);
  const organizationId = useAtomValue(organizationIdAtom); // FIX: Widget orgId comes from embed URL/queryparam
  const contactSessionId = useAtomValue(
    contactSessionIdAtomFamily(organizationId || "")
  );

  // FIX: Track send errors to surface in UI
  const [sendError, setSendError] = useState<string | null>(null);

  const onBack = () => {
    setConversationId(null);
    setScreen("selection");
  };

  const suggestions = useMemo(() => {
    if (!widgetSettings) return [];
    return Object.keys(widgetSettings.defaultSuggestions)
      .map(
        (key) =>
          widgetSettings.defaultSuggestions[
          key as keyof typeof widgetSettings.defaultSuggestions
          ]
      )
      .filter(Boolean) as string[];
  }, [widgetSettings]);

  const conversation = useQuery(
    api.public.conversations.getOne,
    // FIX: Both conversationId AND contactSessionId must exist before querying
    conversationId && contactSessionId
      ? { conversationId, contactSessionId }
      : "skip"
  );

  const messages = useThreadMessages(
    api.public.messages.getMany,
    // FIX: conversation could be undefined (loading) or null (not found).
    // Only pass threadId once conversation is confirmed to exist.
    conversation?.threadId && contactSessionId
      ? { threadId: conversation.threadId, contactSessionId }
      : "skip",
    { initialNumItems: 10 }
  );

  const { topElementRef, handleLoadMore, canLoadMore, isLoadingMore } =
    useInfiniteScroll({
      status: messages.status,
      loadMore: messages.loadMore,
      loadSize: 10,
    });

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { message: "" },
  });

  const createMessage = useAction(api.public.messages.create);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    // FIX: Guard — both must exist or the Convex action will throw UNAUTHORIZED
    if (!conversation?.threadId || !contactSessionId) {
      setSendError("Session expired. Please refresh and start a new chat.");
      return;
    }

    setSendError(null);

    try {
      form.reset();
      await createMessage({
        threadId: conversation.threadId,
        prompt: values.message,
        contactSessionId,
      });
    } catch (err) {
      console.error("[WidgetChat] Failed to send message:", err);

      // FIX: Restore message so user doesn't lose what they typed
      form.setValue("message", values.message);

      // FIX: Parse Convex errors to give a useful message
      const raw = err instanceof Error ? err.message : String(err);
      if (raw.includes("UNAUTHORIZED") || raw.includes("Invalid session")) {
        setSendError("Your session has expired. Please refresh to continue.");
      } else if (raw.includes("resolved")) {
        setSendError("This conversation has been resolved.");
      } else if (raw.includes("PAYMENT_REQUIRED")) {
        setSendError("This organization does not have an active AI subscription.");
      } else if (raw.includes("AI_ERROR") || raw.includes("CONFIGURATION_ERROR")) {
        // Extract the JSON message from ConvexError if possible
        try {
          const parsed = JSON.parse(raw.replace(/^\[ConvexError\] /, ''));
          setSendError(parsed.data?.message || parsed.message || "Failed to send message.");
        } catch {
          // If not json, try to extract from string or just show the string
          const msgMatch = raw.match(/message["\s:]+([^"}\n]+)/);
          setSendError(msgMatch ? msgMatch[1].trim() : raw);
        }
      } else {
        setSendError("Failed to send message. Please try again. " + raw.substring(0, 50));
      }
    }
  };

  // FIX: Show loading state while conversation is being fetched
  if (conversation === undefined && conversationId) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        <p className="text-xs">Loading conversation...</p>
      </div>
    );
  }

  return (
    <>
      <WidgetHeader className="flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-x-3">
          <Button
            onClick={onBack}
            size="icon"
            variant="transparent"
            className="h-8 w-8"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Button>
          <div className="flex flex-col">
            <p className="text-sm font-bold leading-none">
              {widgetSettings?.greetMessage || "Chat"}
            </p>
            <div className="mt-1 flex items-center gap-x-1.5">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wider">
                AI Assistant Online
              </p>
            </div>
          </div>
        </div>
        <Button size="icon" variant="transparent" className="h-8 w-8">
          <MenuIcon className="h-5 w-5" />
        </Button>
      </WidgetHeader>

      <AIConversation>
        <AIConversationContent>
          <InfiniteScrollTrigger
            canLoadMore={canLoadMore}
            isLoadingMore={isLoadingMore}
            onLoadMore={handleLoadMore}
            ref={topElementRef}
          />

          {/* FIX: Loading first page of messages */}
          {messages.status === "LoadingFirstPage" && (
            <div className="flex flex-col gap-3 p-4">
              {[80, 60, 72].map((w, i) => (
                <div
                  key={i}
                  className={`h-8 animate-pulse rounded-xl bg-muted ${i % 2 === 0 ? `w-${w}` : "ml-auto w-60"
                    }`}
                />
              ))}
            </div>
          )}

          {toUIMessages(messages.results ?? [])?.map((message) => (
            <AIMessage
              from={message.role === "user" ? "user" : "assistant"}
              key={message.id}
            >
              <AIMessageContent>
                <AIResponse>{String((message as any).text || "")}</AIResponse>
              </AIMessageContent>
              {message.role === "assistant" && (
                <DicebearAvatar
                  imageUrl="/logo.svg"
                  seed="assistant"
                  size={32}
                />
              )}
            </AIMessage>
          ))}

          {/* FIX: Typing indicator while waiting for AI — shown when last
              message is from user and form is not submitting (AI is generating) */}
          {(() => {
            const uiMsgs = toUIMessages(messages.results ?? []);
            const lastMsg = uiMsgs[uiMsgs.length - 1];
            const isWaitingForAI =
              lastMsg?.role === "user" && !form.formState.isSubmitting;
            return isWaitingForAI ? (
              <AIMessage from="assistant">
                <AIMessageContent>
                  <div className="flex gap-1 py-1">
                    <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:0.2s]" />
                    <div className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground/40 [animation-delay:0.4s]" />
                  </div>
                </AIMessageContent>
                <DicebearAvatar imageUrl="/logo.svg" seed="assistant" size={32} />
              </AIMessage>
            ) : null;
          })()}
        </AIConversationContent>
        <AIConversationScrollButton />
      </AIConversation>

      {toUIMessages(messages.results ?? [])?.length === 1 && (
        <AISuggestions className="flex w-full flex-col items-end p-2">
          {suggestions.map((suggestion) => (
            <AISuggestion
              key={suggestion}
              onClick={() => {
                form.setValue("message", suggestion, {
                  shouldValidate: true,
                  shouldDirty: true,
                  shouldTouch: true,
                });
                form.handleSubmit(onSubmit)();
              }}
              suggestion={suggestion}
            />
          ))}
        </AISuggestions>
      )}

      {/* FIX: Send error display */}
      {sendError && (
        <div className="mx-3 mb-1 flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
          <AlertCircleIcon className="size-3 shrink-0" />
          <span>{sendError}</span>
          <button
            className="ml-auto underline"
            onClick={() => setSendError(null)}
          >
            Dismiss
          </button>
        </div>
      )}

      <Form {...form}>
        <AIInput
          className="rounded-none border-x-0 border-b-0"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FormField
            control={form.control}
            disabled={conversation?.status === "resolved"}
            name="message"
            render={({ field }) => (
              <AIInputTextarea
                disabled={
                  conversation?.status === "resolved" ||
                  form.formState.isSubmitting
                }
                onChange={field.onChange}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    form.handleSubmit(onSubmit)();
                  }
                }}
                placeholder={
                  conversation?.status === "resolved"
                    ? "This conversation has been resolved."
                    : "Type your message..."
                }
                value={field.value}
              />
            )}
          />
          <AIInputToolbar>
            <AIInputTools />
            <AIInputSubmit
              disabled={
                conversation?.status === "resolved" ||
                !form.formState.isValid ||
                form.formState.isSubmitting
              }
              status={form.formState.isSubmitting ? "submitted" : "ready"}
              type="submit"
            />
          </AIInputToolbar>
        </AIInput>
      </Form>
    </>
  );
};
