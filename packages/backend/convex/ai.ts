import { action } from "./_generated/server";
import { v } from "convex/values";
import { api } from "./_generated/api";

// Mock AI responses for MVP - replace with OpenAI integration later
const AI_RESPONSES: Record<string, string[]> = {
  greeting: [
    "Hello! I'm your AI assistant. How can I help you today?",
    "Hi there! Welcome to our support. What can I assist you with?",
    "Hey! Thanks for reaching out. I'm here to help!",
  ],
  billing: [
    "I understand you have a billing question. Let me look into your account details. Your current plan includes all premium features. Would you like me to walk you through your billing history or make any changes?",
    "I can help with billing! Your account is in good standing. I can help you update your payment method, review charges, or upgrade/downgrade your plan. What would you prefer?",
  ],
  technical: [
    "I can help troubleshoot that technical issue. Could you tell me what specific error message you're seeing, or describe the behavior you're experiencing? I'll do my best to resolve it right away.",
    "Let me assist with that technical problem. First, could you try clearing your browser cache and cookies? If the issue persists, I'll escalate to our engineering team with full context.",
  ],
  general: [
    "Thank you for your message! I've understood your request. Let me provide you with the most relevant information to help resolve this quickly.",
    "Great question! Based on our knowledge base, here's what I can tell you. If you need more details, I can connect you with a human agent.",
    "I appreciate you reaching out! Let me look into this for you. I'll have an answer in just a moment.",
  ],
  closing: [
    "Is there anything else I can help you with today?",
    "I'm glad I could help! Feel free to reach out anytime if you need further assistance.",
    "Thank you for choosing our support. Have a wonderful day!",
  ],
};

function getRandomResponse(category: string): string {
  const responses = AI_RESPONSES[category] || AI_RESPONSES["general"]!;
  return responses[Math.floor(Math.random() * responses.length)]!;
}

function categorizeMessage(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
    return "greeting";
  }
  if (
    lower.includes("bill") ||
    lower.includes("payment") ||
    lower.includes("charge") ||
    lower.includes("invoice") ||
    lower.includes("price") ||
    lower.includes("plan")
  ) {
    return "billing";
  }
  if (
    lower.includes("error") ||
    lower.includes("bug") ||
    lower.includes("not working") ||
    lower.includes("broken") ||
    lower.includes("crash") ||
    lower.includes("issue")
  ) {
    return "technical";
  }
  if (lower.includes("thank") || lower.includes("bye") || lower.includes("resolved")) {
    return "closing";
  }
  return "general";
}

// Generate an AI response to a customer message
export const generateResponse = action({
  args: {
    conversationId: v.id("conversations"),
    orgId: v.id("organizations"),
    customerMessage: v.string(),
  },
  handler: async (ctx, args) => {
    // Simulate AI thinking delay
    await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 1200));

    const category = categorizeMessage(args.customerMessage);
    const response = getRandomResponse(category);

    // Store the AI response as a message
    await ctx.runMutation(api.conversations.sendMessage, {
      conversationId: args.conversationId,
      orgId: args.orgId,
      content: response,
      sender: "ai",
      senderName: "AI Assistant",
      isAiGenerated: true,
    });

    return response;
  },
});

// Generate AI summary of a phone call transcript
export const generateCallSummary = action({
  args: {
    transcript: v.array(
      v.object({
        speaker: v.union(v.literal("ai"), v.literal("customer")),
        text: v.string(),
        timestamp: v.number(),
      })
    ),
  },
  handler: async (ctx, args) => {
    // Mock summary for MVP
    await new Promise((resolve) => setTimeout(resolve, 500));

    const customerMessages = args.transcript
      .filter((t) => t.speaker === "customer")
      .map((t) => t.text);

    if (customerMessages.length === 0) {
      return "No customer messages in transcript.";
    }

    return `Customer inquired about ${customerMessages.length > 1 ? "multiple topics" : "a specific issue"}. The AI assistant provided detailed responses and the customer's concern was addressed satisfactorily. Resolution: Issue resolved during the call.`;
  },
});
