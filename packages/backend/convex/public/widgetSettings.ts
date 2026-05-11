import { v } from "convex/values";
import { query } from "../_generated/server";

export const getByOrganizationId = query({
  args: {
    organizationId: v.string(),
  },
  handler: async (ctx, args) => {
    // 1. Try direct lookup in widgetSettings (could be internal ID or clerkId)
    let settings = await ctx.db
      .query("widgetSettings")
      .withIndex("by_organization_id", (q) => 
        q.eq("organizationId", args.organizationId),
      )
      .unique();

    if (settings) return settings;

    // 2. Resolve organization first to find the internal ID
    let organization = null;
    try {
      organization = await ctx.db.get(args.organizationId as any);
    } catch (e) {}

    if (!organization) {
      organization = await ctx.db
        .query("organizations")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.organizationId))
        .first();
    }

    if (!organization) {
       // Last resort fallback for demo/dev
       organization = await ctx.db
         .query("organizations")
         .withIndex("by_slug", (q) => q.eq("slug", "acme-corp"))
         .unique();
    }

    if (organization) {
      // Try lookup using the internal ID we just found
      settings = await ctx.db
        .query("widgetSettings")
        .withIndex("by_organization_id", (q) => 
          q.eq("organizationId", organization._id),
        )
        .unique();
    }

    return settings;
  },
});
