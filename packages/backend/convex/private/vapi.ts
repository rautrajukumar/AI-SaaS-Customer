import { VapiClient, Vapi } from "@vapi-ai/server-sdk";
import { internal } from "../_generated/api";
import { action } from "../_generated/server";
import { getSecretValue, parseSecretString } from "../lib/secrets";
import { ConvexError } from "convex/values";

type VapiSecrets = {
  privateApiKey: string;
  publicApiKey: string;
};

/**
 * Retrieve Vapi credentials – tries AWS Secrets Manager first, then falls back
 * to the `secretValue` column stored directly in the Convex `plugins` table.
 */
async function resolveVapiSecrets(
  ctx: any,
  orgId: string,
): Promise<{ plugin: any; secrets: VapiSecrets }> {
  const plugin = await ctx.runQuery(
    internal.system.plugins.getByOrganizationIdAndService,
    {
      organizationId: orgId,
      service: "vapi" as const,
    },
  );

  if (!plugin) {
    throw new ConvexError({
      code: "NOT_FOUND",
      message: "Plugin not found. Please connect your Vapi account first.",
    });
  }

  // 1. Try AWS Secrets Manager (if credentials are configured)
  const hasAws =
    process.env.AWS_REGION &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY;

  if (hasAws) {
    try {
      const secretValue = await getSecretValue(plugin.secretName);
      const secretData = parseSecretString<VapiSecrets>(secretValue);

      if (secretData?.privateApiKey && secretData?.publicApiKey) {
        return { plugin, secrets: secretData };
      }
    } catch (error) {
      console.warn("AWS Secrets Manager read failed, trying DB fallback:", error);
    }
  }

  // 2. Fallback – read from DB
  if (plugin.secretValue) {
    try {
      const secretData = JSON.parse(plugin.secretValue) as VapiSecrets;

      if (secretData?.privateApiKey && secretData?.publicApiKey) {
        return { plugin, secrets: secretData };
      }
    } catch {
      // JSON parse failed
    }
  }

  throw new ConvexError({
    code: "NOT_FOUND",
    message: "Credentials not found or incomplete. Please reconnect your Vapi account.",
  });
}

export const getAssistants = action({
  args: {},
  handler: async (ctx): Promise<Vapi.Assistant[]> => {
    const identity = await ctx.auth.getUserIdentity();
            
    if (identity === null) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Identity not found",
      });
    }

    const orgId = identity.orgId as string;

    if (!orgId) {
      return [];
    }

    const subscription = await ctx.runQuery(
      internal.system.subscriptions.getByOrganizationId,
      {
        organizationId: orgId,
      },
    );

    if (subscription?.status !== "active") {
      throw new ConvexError({
        code: "PAYMENT_REQUIRED",
        message: "Missing active subscription",
      });
    }

    const { secrets } = await resolveVapiSecrets(ctx, orgId);

    const vapiClient = new VapiClient({
      token: secrets.privateApiKey,
    });

    const assistants = await vapiClient.assistants.list();

    return assistants;
  },
});

export const getPhoneNumbers = action({
  args: {},
  handler: async (ctx): Promise<Vapi.ListPhoneNumbersResponseItem[]> => {
    const identity = await ctx.auth.getUserIdentity();
            
    if (identity === null) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Identity not found",
      });
    }

    const orgId = identity.orgId as string;

    if (!orgId) {
      throw new ConvexError({
        code: "UNAUTHORIZED",
        message: "Organization not found",
      });
    }

    const subscription = await ctx.runQuery(
      internal.system.subscriptions.getByOrganizationId,
      {
        organizationId: orgId,
      },
    );

    if (subscription?.status !== "active") {
      throw new ConvexError({
        code: "PAYMENT_REQUIRED",
        message: "Missing active subscription",
      });
    }

    const { secrets } = await resolveVapiSecrets(ctx, orgId);

    const vapiClient = new VapiClient({
      token: secrets.privateApiKey,
    });

    const phoneNumbers = await vapiClient.phoneNumbers.list();

    return phoneNumbers;
  },
});
