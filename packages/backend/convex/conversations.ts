import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get all conversations for an org, sorted by last message
export const list = query({
  args: {
    orgId: v.id("organizations"),
    status: v.optional(
      v.union(
        v.literal("active"),
        v.literal("waiting"),
        v.literal("resolved"),
        v.literal("unresolved"),
        v.literal("escalated")
      )
    ),
  },
  handler: async (ctx, args) => {
    let q;
    if (args.status) {
      q = ctx.db
        .query("conversations")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", args.status!)
        );
    } else {
      q = ctx.db
        .query("conversations")
        .withIndex("by_org", (q) => q.eq("orgId", args.orgId));
    }
    const conversations = await q.order("desc").collect();
    return conversations;
  },
});

// Get a single conversation with its messages
export const get = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const conversation = await ctx.db.get(args.conversationId);
    return conversation;
  },
});

// Get messages for a conversation
export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) =>
        q.eq("conversationId", args.conversationId)
      )
      .order("asc")
      .collect();
    return messages;
  },
});

// Create a new conversation (when customer initiates chat)
export const create = mutation({
  args: {
    orgId: v.id("organizations"),
    customerId: v.string(),
    customerName: v.string(),
    customerEmail: v.optional(v.string()),
    channel: v.union(v.literal("chat"), v.literal("phone")),
    subject: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const conversationId = await ctx.db.insert("conversations", {
      orgId: args.orgId,
      customerId: args.customerId,
      customerName: args.customerName,
      customerEmail: args.customerEmail,
      channel: args.channel,
      status: "active",
      isAiHandled: true,
      subject: args.subject,
      priority: "medium",
      lastMessageAt: now,
      createdAt: now,
    });
    return conversationId;
  },
});

// Send a message in a conversation
export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    orgId: v.id("organizations"),
    content: v.string(),
    sender: v.union(v.literal("customer"), v.literal("agent"), v.literal("ai")),
    senderName: v.string(),
    isAiGenerated: v.boolean(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      orgId: args.orgId,
      content: args.content,
      sender: args.sender,
      senderName: args.senderName,
      isAiGenerated: args.isAiGenerated,
      createdAt: now,
    });

    // Update conversation's last message time
    await ctx.db.patch(args.conversationId, {
      lastMessageAt: now,
    });

    return messageId;
  },
});

// Update conversation status
export const updateStatus = mutation({
  args: {
    conversationId: v.id("conversations"),
    status: v.union(
      v.literal("active"),
      v.literal("waiting"),
      v.literal("resolved"),
      v.literal("unresolved"),
      v.literal("escalated")
    ),
  },
  handler: async (ctx, args) => {
    const patch: Record<string, unknown> = { status: args.status };
    if (args.status === "resolved") {
      patch.resolvedAt = Date.now();
    }
    await ctx.db.patch(args.conversationId, patch);
  },
});

// Assign conversation to an agent
export const assign = mutation({
  args: {
    conversationId: v.id("conversations"),
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.conversationId, {
      assignedTo: args.userId,
      isAiHandled: false,
    });
  },
});

// Get conversation counts by status for an org
export const getCounts = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    const all = await ctx.db
      .query("conversations")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    return {
      total: all.length,
      active: all.filter((c) => c.status === "active").length,
      waiting: all.filter((c) => c.status === "waiting").length,
      resolved: all.filter((c) => c.status === "resolved").length,
    };
  },
});
