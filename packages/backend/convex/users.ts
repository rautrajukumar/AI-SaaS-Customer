import { query, mutation } from "./_generated/server";

export const getMany = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();

    return users;
  },
});

export const add = mutation({
  args: {},
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();

    if (identity === null) {
      throw new Error("Not authenticated");
    }

    const orgId = identity.orgId as string;

    if (!orgId) {
      // In a real app we'd look up the org or create one, 
      // but for this demo let's assume one exists or use a fallback.
      return null;
    }

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_org", (q) => q.eq("orgId", orgId as any))
      .filter((q) => q.eq(q.field("email"), identity.email))
      .first();

    if (existingUser) return existingUser._id;

    const userId = await ctx.db.insert("users", {
      name: identity.name || "Unknown User",
      email: identity.email!,
      orgId: orgId as any,
      role: "admin",
      status: "online",
      lastActiveAt: Date.now(),
    });

    return userId;
  },
});
