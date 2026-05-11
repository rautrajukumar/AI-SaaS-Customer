import { ConvexError, v } from "convex/values";
import { mutation } from "../_generated/server";

export const upsert = mutation({
  args: {
    service: v.union(v.literal("vapi")),
    organizationId: v.string(),
    value: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new ConvexError({ code: "UNAUTHORIZED", message: "Not authenticated" });

    const existing = await ctx.db
      .query("plugins")
      .withIndex("by_organization_id_and_service", (q) =>
        q.eq("organizationId", args.organizationId).eq("service", args.service)
      )
      .unique();

    // FIX: Update existing or insert new plugin
    const secretName = `tenant/${args.organizationId}/${args.service}`; // FIX: Stable secret identifier
    
    if (existing) {
      await ctx.db.patch(existing._id, { secretName, secretValue: args.value }); // FIX: Persist DB fallback secretValue
    } else {
      await ctx.db.insert("plugins", {
        organizationId: args.organizationId,
        service: args.service,
        secretName, // FIX: Store secret name separately from secret value
        secretValue: args.value, // FIX: Store JSON string for DB fallback reads
      });
    }
  },
});
