import { query } from "./_generated/server";
import { supportAgent } from "./system/ai/agents/supportAgent";

export const getAgentMessages = query({
  args: {},
  handler: async (ctx) => {
    // Get a recent thread from conversations to check
    const conv = await ctx.db.query("conversations").order("desc").first();
    if (!conv || !conv.threadId) return "No thread";

    return await supportAgent.listMessages(ctx, {
      threadId: conv.threadId,
      paginationOpts: { numItems: 20, cursor: null },
    });
  },
});
