import { action } from "./_generated/server";
import { supportAgent } from "./system/ai/agents/supportAgent";

export const testAI = action({
  args: {},
  handler: async (ctx) => {
    try {
      const { threadId } = await supportAgent.createThread(ctx, { userId: "test-user" });
      console.log("Thread created:", threadId);
      const response = await supportAgent.streamText(
        ctx,
        { threadId },
        {
          prompt: "Hello, please reply with 'OK'",
          tools: {},
        }
      );
      // Wait for completion
      const text = await response.text;
      console.log("AI Response text:", text);
      
      const msgs = await supportAgent.listMessages(ctx, { threadId, paginationOpts: { numItems: 10, cursor: null } });
      console.log("Messages in DB:", msgs.page.map((m: any) => m.role + ": " + m.text));
      
      return { success: true, textLength: text.length, msgs: msgs.page };
    } catch (err: any) {
      console.error("AI Error:", err);
      return { success: false, error: err.message, raw: JSON.stringify(err) };
    }
  },
});
