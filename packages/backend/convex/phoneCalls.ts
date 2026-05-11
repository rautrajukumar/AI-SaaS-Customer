import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// List phone calls for an org
export const list = query({
  args: {
    orgId: v.id("organizations"),
    status: v.optional(
      v.union(
        v.literal("in-progress"),
        v.literal("completed"),
        v.literal("failed"),
        v.literal("no-answer")
      )
    ),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("phoneCalls")
        .withIndex("by_org_status", (q) =>
          q.eq("orgId", args.orgId).eq("status", args.status!)
        )
        .order("desc")
        .collect();
    }
    return await ctx.db
      .query("phoneCalls")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .order("desc")
      .collect();
  },
});

// Get a single phone call
export const get = query({
  args: { callId: v.id("phoneCalls") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.callId);
  },
});

// Initiate a new phone call
export const create = mutation({
  args: {
    orgId: v.id("organizations"),
    customerPhone: v.string(),
    customerName: v.string(),
    direction: v.union(v.literal("inbound"), v.literal("outbound")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const callId = await ctx.db.insert("phoneCalls", {
      orgId: args.orgId,
      customerPhone: args.customerPhone,
      customerName: args.customerName,
      direction: args.direction,
      status: "in-progress",
      aiHandled: true,
      startedAt: now,
    });
    return callId;
  },
});

// Update call status
export const updateStatus = mutation({
  args: {
    callId: v.id("phoneCalls"),
    status: v.union(
      v.literal("in-progress"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("no-answer")
    ),
  },
  handler: async (ctx, args) => {
    const patch: Record<string, unknown> = { status: args.status };
    if (args.status === "completed" || args.status === "failed" || args.status === "no-answer") {
      patch.endedAt = Date.now();
    }
    await ctx.db.patch(args.callId, patch);
  },
});

// Complete a call with transcript and summary
export const complete = mutation({
  args: {
    callId: v.id("phoneCalls"),
    duration: v.number(),
    summary: v.string(),
    sentiment: v.union(v.literal("positive"), v.literal("neutral"), v.literal("negative")),
    resolution: v.optional(v.string()),
    transcript: v.array(
      v.object({
        speaker: v.union(v.literal("ai"), v.literal("customer")),
        text: v.string(),
        timestamp: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.callId, {
      status: "completed",
      duration: args.duration,
      summary: args.summary,
      sentiment: args.sentiment,
      resolution: args.resolution,
      transcript: args.transcript,
      endedAt: Date.now(),
    });
  },
});

// Get call statistics for an org
export const getStats = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    const calls = await ctx.db
      .query("phoneCalls")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();

    const completed = calls.filter((c) => c.status === "completed");
    const totalDuration = completed.reduce((sum, c) => sum + (c.duration || 0), 0);
    const avgDuration = completed.length > 0 ? totalDuration / completed.length : 0;

    return {
      total: calls.length,
      active: calls.filter((c) => c.status === "in-progress").length,
      completed: completed.length,
      failed: calls.filter((c) => c.status === "failed" || c.status === "no-answer").length,
      avgDuration: Math.round(avgDuration),
      positiveSentiment: completed.filter((c) => c.sentiment === "positive").length,
      negativeSentiment: completed.filter((c) => c.sentiment === "negative").length,
    };
  },
});
