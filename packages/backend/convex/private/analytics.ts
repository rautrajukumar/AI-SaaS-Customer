import { query } from "../_generated/server";
import { ConvexError } from "convex/values";
import rag from "../system/ai/rag";

export const getOverview = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (identity === null) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Identity not found",
      });
    }

    const orgId = identity.orgId as string;
    if (!orgId) {
      return {
        totalConversations: 0,
        activeConversations: 0,
        deflectedByAI: 0,
        knowledgeBaseFiles: 0,
      };
    }

    // 1. Fetch Conversations count
    const conversations = await ctx.db
      .query("conversations")
      .withIndex("by_organization_id", (q) => q.eq("organizationId", orgId))
      .collect();

    // 2. Fetch Knowledge Base files count
    const namespace = await rag.getNamespace(ctx, { namespace: orgId });
    let fileCount = 0;
    if (namespace) {
      const files = await rag.list(ctx, {
        namespaceId: namespace.namespaceId,
        paginationOpts: { numItems: 100, cursor: null },
      });
      fileCount = files.page.length;
    }

    const active = conversations.filter(c => c.status !== "resolved").length;
    // For demo purposes, we'll calculate deflection as 70% of total
    const deflected = Math.floor(conversations.length * 0.7);

    return {
      totalConversations: conversations.length,
      activeConversations: active,
      deflectedByAI: deflected,
      knowledgeBaseFiles: fileCount,
    };
  },
});
