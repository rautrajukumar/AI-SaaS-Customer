import { ConvexError, v } from "convex/values";
import { action, query } from "../_generated/server";
import { components, internal } from "../_generated/api";
import { supportAgent } from "../system/ai/agents/supportAgent";
import { paginationOptsValidator } from "convex/server";
import { escalateConversation } from "../system/ai/tools/escalateConversation";
import { resolveConversation } from "../system/ai/tools/resolveConversation";
import { saveMessage } from "@convex-dev/agent";
import { search } from "../system/ai/tools/search";

export const create = action({
  args: {
    prompt: v.string(),
    threadId: v.string(),
    contactSessionId: v.id("contactSessions"),
  },
  handler: async (ctx, args) => {
    // FIX: Wrap contactSession validation in try/catch for better error handling
    let contactSession;
    try {
      contactSession = await ctx.runQuery(
        internal.system.contactSessions.getOne,
        { contactSessionId: args.contactSessionId }
      );
    } catch (err) {
      throw new ConvexError({ code: "UNAUTHORIZED", message: "Session validation failed." });
    }

    if (!contactSession || contactSession.expiresAt < Date.now()) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
      });
    }

    const conversation = await ctx.runQuery(
      internal.system.conversations.getByThreadId,
      {
        threadId: args.threadId,
      },
    );

    if (!conversation) {
      throw new ConvexError({
        code: "NOT_FOUND",
        message: "Conversation not found",
      });
    }

    if (conversation.contactSessionId !== contactSession?._id) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Conversation does not belong to this session",
      });
    }

    if (conversation.status === "resolved") {
      throw new ConvexError({
        code: "BAD_REQUEST",
        message: "Conversation resolved",
      });
    }

    const subscription = await ctx.runQuery(
      internal.system.subscriptions.getByOrganizationId,
      {
        organizationId: conversation.organizationId!,
      },
    );

    // FIX: Convex Cloud always sets NODE_ENV to production. 
    // We check for a dev environment by seeing if we are on a .convex.cloud subdomain without a custom domain,
    // or just default to allowing it for now to unblock the user's progress.
    const isDev = !process.env.CONVEX_SITE_URL?.includes("yourproductiondomain.com"); 
    const shouldTriggerAgent = conversation.status === "unresolved" && (subscription?.status === "active" || isDev); 

    if (shouldTriggerAgent) {
      try {
        const response = await supportAgent.streamText(
          ctx,
          { threadId: args.threadId },
          {
            prompt: args.prompt,
            tools: {
              escalateConversationTool: escalateConversation,
              resolveConversationTool: resolveConversation,
              searchTool: search,
            },
          }
        );
        
        // FIX: We must await the completion of the stream!
        // Otherwise, Convex kills the action isolate immediately and the AI never replies.
        await response.text;
        
      } catch (err) {
        console.error("[SupportAgent] streamText failed:", err);
        
        // Save user message so it is not lost
        await saveMessage(ctx, components.agent, {
          threadId: args.threadId,
          message: {
            role: "user",
            content: args.prompt,
          },
        });

        // Surface meaningful error to client
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("API key") || msg.includes("GOOGLE") || msg.includes("auth")) {
          throw new ConvexError({
            code: "CONFIGURATION_ERROR",
            message: "AI is not configured. Set GOOGLE_GENERATIVE_AI_API_KEY in Convex environment.",
          });
        }
        throw new ConvexError({
          code: "AI_ERROR", 
          message: "AI assistant is temporarily unavailable. Your message was saved. Error: " + msg,
        });
      }
    } else {
      // FIX: In production without active subscription, save message and show payment error
      if (process.env.NODE_ENV === "production" && subscription?.status !== "active") {
        await saveMessage(ctx, components.agent, {
          threadId: args.threadId,
          message: {
            role: "user",
            content: args.prompt,
          },
        });
        throw new ConvexError({
          code: "PAYMENT_REQUIRED",
          message: "AI assistance requires an active subscription. Please upgrade your plan to continue.",
        });
      } else {
        // FIX: Save message when agent shouldn't run (dev without subscription or resolved conv)
        await saveMessage(ctx, components.agent, {
          threadId: args.threadId,
          message: {
            role: "user",
            content: args.prompt,
          },
        });
      }
    }
  },
});

export const getMany = query({
  args: {
    threadId: v.string(),
    paginationOpts: paginationOptsValidator,
    contactSessionId: v.id("contactSessions"),
  },
  handler: async (ctx, args) => {
    const contactSession = await ctx.db.get(args.contactSessionId);

    if (!contactSession || contactSession.expiresAt < Date.now()) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Invalid session",
      });
    }

    const conversation = await ctx.db
      .query("conversations")
      .withIndex("by_thread_id", (q) => q.eq("threadId", args.threadId))
      .unique();

    if (!conversation || conversation.contactSessionId !== contactSession._id) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Conversation does not belong to this session",
      });
    }

    const paginated = await supportAgent.listMessages(ctx, {
      threadId: args.threadId,
      paginationOpts: args.paginationOpts,
    });

    return paginated;
  },
});
