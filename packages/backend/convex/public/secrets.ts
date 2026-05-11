import { v } from "convex/values";
import { internal } from "../_generated/api";
import { action } from "../_generated/server";
import { getSecretValue, parseSecretString } from "../lib/secrets";

export const getVapiSecrets = action({
  args: { organizationId: v.string() },
  handler: async (ctx, args) => {
    try {
      const plugin = await ctx.runQuery(
        internal.system.plugins.getByOrganizationIdAndService,
        {
          organizationId: args.organizationId,
          service: "vapi",
        },
      );

      // FIX: Return null gracefully — not every org has VAPI configured
      if (!plugin) return null;

      // 1. Try AWS Secrets Manager
      const hasAws =
        process.env.AWS_REGION &&
        process.env.AWS_ACCESS_KEY_ID &&
        process.env.AWS_SECRET_ACCESS_KEY;

      if (hasAws) {
        try {
          const secret = await getSecretValue(plugin.secretName);
          const secretData = parseSecretString<{
            privateApiKey: string;
            publicApiKey: string;
          }>(secret);

          if (secretData?.publicApiKey && secretData?.privateApiKey) {
            return { publicApiKey: secretData.publicApiKey };
          }
        } catch (error) {
          console.warn("AWS read failed, trying DB fallback:", error);
        }
      }

      // 2. Fallback – read from DB
      if (plugin.secretValue) {
        try {
          const secretData = JSON.parse(plugin.secretValue) as {
            privateApiKey: string;
            publicApiKey: string;
          };

          if (secretData?.publicApiKey && secretData?.privateApiKey) {
            return { publicApiKey: secretData.publicApiKey };
          }
        } catch {
          // JSON parse failed
        }
      }

      return null;
    } catch (err) {
      // FIX: Never crash widget init over missing VAPI — it is optional
      console.error("[getVapiSecrets] Failed:", err);
      return null;
    }
  },
});
