import { action } from "./_generated/server";

export const testEnv = action({
  args: {},
  handler: async (ctx) => {
    return {
      NODE_ENV: process.env.NODE_ENV,
      CONVEX_CLOUD_URL: process.env.CONVEX_CLOUD_URL,
      IS_PROD: process.env.NODE_ENV === "production",
    };
  },
});
