import { createTool } from "@convex-dev/agent";
import z from "zod";
import { internal } from "../../../_generated/api";
import { supportAgent } from "../agents/supportAgent";

export const escalateConversation = createTool({
  description: "Escalate a conversation",
  inputSchema: z.object({}),
  execute: async (ctx) => {
    const threadId = ctx.threadId;
    if (!threadId) {
      return "Missing thread ID";
    }

    await ctx.runMutation(internal.system.conversations.escalate, {
      threadId: threadId,
    });

    await supportAgent.saveMessage(ctx, {
      threadId: threadId,
      message: {
        role: "assistant",
        content: "Conversation escalated to a human operator.",
      }
    });

    return "Conversation escalated to a human operator";
  },
});
