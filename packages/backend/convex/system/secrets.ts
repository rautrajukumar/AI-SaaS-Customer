import { v } from "convex/values";
import { internal } from "../_generated/api";
import { internalAction } from "../_generated/server";
import { upsertSecret } from "../lib/secrets";

export const upsert = internalAction({
  args: {
    organizationId: v.string(),
    service: v.union(v.literal("vapi")),
    value: v.any(),
  },
  handler: async (ctx, args) => {
    const secretName = `tenant/${args.organizationId}/${args.service}`;
    const secretValueString = JSON.stringify(args.value);

    // Check if AWS credentials are configured
    const hasAws =
      process.env.AWS_REGION &&
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY;

    if (hasAws) {
      try {
        await upsertSecret(secretName, args.value);
      } catch (error) {
        console.warn(
          "AWS Secrets Manager failed, falling back to DB storage:",
          error,
        );
        // Fall through to DB storage below
      }
    } else {
      console.info(
        "AWS credentials not configured – storing secret in Convex DB.",
      );
    }

    // FIX: Always proceed to DB storage to avoid server errors
    // This ensures the secrets work even without AWS

    // Always persist the plugin record (and store the secret value in DB as
    // fallback so that reads work even when AWS is unavailable).
    await ctx.runMutation(internal.system.plugins.upsert, {
      service: args.service,
      secretName,
      organizationId: args.organizationId,
      secretValue: secretValueString,
    });

    return { status: "success" };
  },
});
