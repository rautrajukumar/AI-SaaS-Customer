import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

// Get organization by ID
export const get = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.orgId);
  },
});

// Get organization by slug
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
  },
});

// Create a new organization
export const create = mutation({
  args: {
    name: v.string(),
    slug: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const orgId = await ctx.db.insert("organizations", {
      name: args.name,
      slug: args.slug,
      plan: args.plan,
      settings: {
        aiEnabled: true,
        aiModel: "gpt-4",
        welcomeMessage: "Hi! How can I help you today?",
        brandColor: "#3b82f6",
        widgetPosition: "bottom-right",
      },
      createdAt: now,
    });
    return orgId;
  },
});

// Update organization settings
export const updateSettings = mutation({
  args: {
    orgId: v.id("organizations"),
    settings: v.object({
      aiEnabled: v.boolean(),
      aiModel: v.string(),
      welcomeMessage: v.string(),
      brandColor: v.string(),
      widgetPosition: v.union(v.literal("bottom-right"), v.literal("bottom-left")),
    }),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.orgId, { settings: args.settings });
  },
});

// List members of an org
export const listMembers = query({
  args: { orgId: v.id("organizations") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_org", (q) => q.eq("orgId", args.orgId))
      .collect();
  },
});

// Add a member to an org
export const addMember = mutation({
  args: {
    orgId: v.id("organizations"),
    name: v.string(),
    email: v.string(),
    role: v.union(v.literal("admin"), v.literal("agent"), v.literal("viewer")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("users", {
      name: args.name,
      email: args.email,
      orgId: args.orgId,
      role: args.role,
      status: "offline",
      lastActiveAt: now,
    });
  },
});
