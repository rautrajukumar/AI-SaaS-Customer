import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { supportAgent } from "./system/ai/agents/supportAgent";

// Full end-to-end test of the widget flow
export const testWidgetFlow = action({
  args: {},
  handler: async (ctx) => {
    try {
      // Step 1: Get demo org
      const demoOrg = await ctx.runQuery(api.seed.getDemoOrg);
      if (!demoOrg) {
        return { success: false, step: "getDemoOrg", error: "No demo org found" };
      }
      console.log("Step 1 - Org:", demoOrg._id);

      // Step 2: Create a contact session
      const contactSessionId = await ctx.runMutation(api.public.contactSessions.create, {
        organizationId: demoOrg._id,
        name: "Test User",
        email: "test@test.com",
      });
      console.log("Step 2 - Session:", contactSessionId);

      // Step 3: Create a conversation  
      const conversationId = await ctx.runMutation(api.public.conversations.create, {
        organizationId: demoOrg._id,
        contactSessionId,
      });
      console.log("Step 3 - Conversation:", conversationId);

      // Step 4: Get the conversation to get the threadId
      const conversation = await ctx.runQuery(api.public.conversations.getOne, {
        conversationId,
        contactSessionId,
      });
      console.log("Step 4 - Thread:", conversation?.threadId);
      if (!conversation?.threadId) {
        return { success: false, step: "getConversation", error: "No threadId" };
      }

      // Step 5: Send a message (this is what happens when widget user types)
      console.log("Step 5 - Sending message...");
      await ctx.runAction(api.public.messages.create, {
        threadId: conversation.threadId,
        contactSessionId,
        prompt: "Hello! What can you help me with?",
      });
      console.log("Step 5 - Message sent successfully");

      // Step 6: Check messages in thread
      const msgs = await supportAgent.listMessages(ctx, {
        threadId: conversation.threadId,
        paginationOpts: { numItems: 20, cursor: null },
      });

      const simplified = msgs.page.map((m: any) => ({
        role: m.role,
        text: ((m.text) || "(no text)").substring(0, 100),
      }));
      console.log("Step 6 - Messages:", JSON.stringify(simplified, null, 2));

      return {
        success: true,
        messageCount: msgs.page.length,
        hasAIReply: msgs.page.some((m: any) => m.role === "assistant" && m.text?.length > 5),
        messages: simplified,
      };
    } catch (err: any) {
      console.error("FLOW TEST FAILED:", err);
      return {
        success: false,
        error: err.message,
        data: err.data,
        stack: err.stack?.substring(0, 500),
      };
    }
  },
});
