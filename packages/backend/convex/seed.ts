import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import type { RegisteredMutation, RegisteredQuery } from "convex/server";

// Seed the database with demo data
export const seed: RegisteredMutation<"public", {}, Promise<{ orgId: Id<"organizations">; message: string; }>> = mutation({
  handler: async (ctx): Promise<{ orgId: Id<"organizations">; message: string; }> => {
    // Check if already seeded (specifically for the demo org)
    const existing = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", "acme-corp"))
      .unique();
    if (existing) return { orgId: existing._id, message: "Already seeded" };

    const now = Date.now();
    const hour = 60 * 60 * 1000;
    const day = 24 * hour;

    // Create demo organization
    const orgId = await ctx.db.insert("organizations", {
      name: "Acme Corp",
      slug: "acme-corp",
      plan: "pro",
      settings: {
        aiEnabled: true,
        aiModel: "gpt-4",
        welcomeMessage: "Hi! How can I help you today?",
        brandColor: "#3b82f6",
        widgetPosition: "bottom-right",
      },
      createdAt: now - 30 * day,
    });

    // Create demo users
    const adminId = await ctx.db.insert("users", {
      name: "Sarah Chen",
      email: "sarah@acmecorp.com",
      orgId,
      role: "admin",
      status: "online",
      lastActiveAt: now,
    });

    const agent1Id = await ctx.db.insert("users", {
      name: "Marcus Johnson",
      email: "marcus@acmecorp.com",
      orgId,
      role: "agent",
      status: "online",
      lastActiveAt: now - 5 * 60 * 1000,
    });

    await ctx.db.insert("users", {
      name: "Emily Rodriguez",
      email: "emily@acmecorp.com",
      orgId,
      role: "agent",
      status: "away",
      lastActiveAt: now - 2 * hour,
    });

    // Create demo conversations
    const conv1 = await ctx.db.insert("conversations", {
      orgId,
      customerId: "cust_001",
      customerName: "Alex Thompson",
      customerEmail: "alex@techstart.io",
      channel: "chat",
      status: "active",
      isAiHandled: true,
      subject: "API Integration Help",
      priority: "high",
      sentiment: "neutral",
      lastMessageAt: now - 2 * 60 * 1000,
      createdAt: now - 15 * 60 * 1000,
    });

    const conv2 = await ctx.db.insert("conversations", {
      orgId,
      customerId: "cust_002",
      customerName: "Jessica Park",
      customerEmail: "jessica@designhub.co",
      channel: "chat",
      status: "active",
      assignedTo: agent1Id,
      isAiHandled: false,
      subject: "Billing Question",
      priority: "medium",
      sentiment: "positive",
      lastMessageAt: now - 8 * 60 * 1000,
      createdAt: now - 45 * 60 * 1000,
    });

    const conv3 = await ctx.db.insert("conversations", {
      orgId,
      customerId: "cust_003",
      customerName: "David Kim",
      customerEmail: "david@cloudops.dev",
      channel: "chat",
      status: "waiting",
      isAiHandled: true,
      subject: "Feature Request",
      priority: "low",
      sentiment: "positive",
      lastMessageAt: now - 30 * 60 * 1000,
      createdAt: now - 2 * hour,
    });

    const conv4 = await ctx.db.insert("conversations", {
      orgId,
      customerId: "cust_004",
      customerName: "Maria Santos",
      customerEmail: "maria@retailflow.com",
      channel: "chat",
      status: "resolved",
      assignedTo: adminId,
      isAiHandled: false,
      subject: "Account Setup",
      priority: "medium",
      sentiment: "positive",
      lastMessageAt: now - 4 * hour,
      createdAt: now - 6 * hour,
      resolvedAt: now - 4 * hour,
    });

    const conv5 = await ctx.db.insert("conversations", {
      orgId,
      customerId: "cust_005",
      customerName: "Ryan O'Brien",
      customerEmail: "ryan@fastlogistics.io",
      channel: "chat",
      status: "active",
      isAiHandled: true,
      subject: "Performance Issues",
      priority: "urgent",
      sentiment: "negative",
      lastMessageAt: now - 1 * 60 * 1000,
      createdAt: now - 10 * 60 * 1000,
    });

    // Create messages for conv1 (active AI conversation)
    await ctx.db.insert("messages", {
      conversationId: conv1,
      orgId,
      content: "Hi, I'm trying to integrate your API with our Node.js backend but getting CORS errors. Can you help?",
      sender: "customer",
      senderName: "Alex Thompson",
      isAiGenerated: false,
      createdAt: now - 14 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv1,
      orgId,
      content: "Hello Alex! I'd be happy to help with the CORS issue. This usually happens when the API domain isn't whitelisted in your configuration. You'll need to add our API endpoint to your allowed origins. Here's how:\n\n1. Go to Settings → API Configuration\n2. Under 'Allowed Origins', add your domain\n3. Make sure to include both http and https variants\n\nWould you like me to walk you through this step by step?",
      sender: "ai",
      senderName: "AI Assistant",
      isAiGenerated: true,
      metadata: {
        confidence: 0.92,
        sources: ["API Documentation - CORS Setup"],
      },
      createdAt: now - 13 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv1,
      orgId,
      content: "I already added it but still getting the error. Here's my config: { origin: 'https://myapp.techstart.io' }",
      sender: "customer",
      senderName: "Alex Thompson",
      isAiGenerated: false,
      createdAt: now - 5 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv1,
      orgId,
      content: "I see the issue! Your origin configuration looks correct, but you may also need to include the port number if you're running on a non-standard port during development. Try adding 'https://myapp.techstart.io:3000' as well. Also, make sure you've deployed the updated configuration — changes take about 30 seconds to propagate.",
      sender: "ai",
      senderName: "AI Assistant",
      isAiGenerated: true,
      metadata: {
        confidence: 0.88,
        sources: ["API Documentation - CORS Setup", "Troubleshooting Guide"],
      },
      createdAt: now - 4 * 60 * 1000,
    });

    // Messages for conv2
    await ctx.db.insert("messages", {
      conversationId: conv2,
      orgId,
      content: "Hi, I was charged twice for my Pro subscription this month. Can you check?",
      sender: "customer",
      senderName: "Jessica Park",
      isAiGenerated: false,
      createdAt: now - 44 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv2,
      orgId,
      content: "I apologize for the inconvenience, Jessica. Let me look into this right away. I can see that there was indeed a duplicate charge on your account. I've initiated a refund for the extra charge which should appear in 3-5 business days.",
      sender: "agent",
      senderName: "Marcus Johnson",
      isAiGenerated: false,
      createdAt: now - 40 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv2,
      orgId,
      content: "Thank you Marcus! That was quick. Will I get an email confirmation?",
      sender: "customer",
      senderName: "Jessica Park",
      isAiGenerated: false,
      createdAt: now - 10 * 60 * 1000,
    });

    // Messages for conv5 (urgent)
    await ctx.db.insert("messages", {
      conversationId: conv5,
      orgId,
      content: "Our dashboard has been extremely slow for the past hour. It's affecting our entire team. This is urgent!",
      sender: "customer",
      senderName: "Ryan O'Brien",
      isAiGenerated: false,
      createdAt: now - 9 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv5,
      orgId,
      content: "I understand the urgency, Ryan. I'm checking our system status right now. We're currently aware of increased latency in the US-East region. Our engineering team is actively working on this. Expected resolution time is within the next 30 minutes. I'll keep you updated on the progress.",
      sender: "ai",
      senderName: "AI Assistant",
      isAiGenerated: true,
      metadata: {
        confidence: 0.95,
        sources: ["System Status Page", "Incident Report #2847"],
        suggestedActions: ["Escalate to engineering", "Check status page"],
      },
      createdAt: now - 8 * 60 * 1000,
    });

    await ctx.db.insert("messages", {
      conversationId: conv5,
      orgId,
      content: "30 minutes is too long. We're losing revenue here. Can you escalate?",
      sender: "customer",
      senderName: "Ryan O'Brien",
      isAiGenerated: false,
      createdAt: now - 2 * 60 * 1000,
    });

    // Create demo phone calls
    await ctx.db.insert("phoneCalls", {
      orgId,
      customerPhone: "+1-555-0142",
      customerName: "Michael Brown",
      direction: "inbound",
      status: "completed",
      duration: 245,
      sentiment: "positive",
      summary: "Customer called about account upgrade options. AI explained the Pro and Enterprise plans, compared features, and answered pricing questions. Customer decided to upgrade to Pro.",
      resolution: "Customer upgraded to Pro plan",
      transcript: [
        { speaker: "ai", text: "Thank you for calling Acme Corp support. How can I help you today?", timestamp: 0 },
        { speaker: "customer", text: "Hi, I'd like to know about upgrading my account.", timestamp: 5 },
        { speaker: "ai", text: "I'd be happy to help with that! We have two upgrade options: Pro at $49/month and Enterprise at $199/month. The Pro plan includes unlimited conversations, AI phone support, and priority response times. Enterprise adds custom AI training, dedicated account manager, and SLA guarantees. Which features are most important to you?", timestamp: 8 },
        { speaker: "customer", text: "The Pro plan sounds perfect. Can I upgrade right now?", timestamp: 35 },
        { speaker: "ai", text: "Absolutely! I can initiate the upgrade for you right now. Your current billing cycle will be prorated, so you'll only pay the difference for the remaining days. Shall I proceed?", timestamp: 40 },
        { speaker: "customer", text: "Yes, please go ahead.", timestamp: 55 },
        { speaker: "ai", text: "I've processed your upgrade to the Pro plan. You'll receive a confirmation email shortly. Is there anything else I can help you with?", timestamp: 60 },
        { speaker: "customer", text: "No, that's everything. Thank you!", timestamp: 75 },
        { speaker: "ai", text: "You're welcome! Enjoy your Pro features. Have a great day!", timestamp: 78 },
      ],
      aiHandled: true,
      startedAt: now - 3 * hour,
      endedAt: now - 3 * hour + 245 * 1000,
    });

    await ctx.db.insert("phoneCalls", {
      orgId,
      customerPhone: "+1-555-0198",
      customerName: "Lisa Wang",
      direction: "inbound",
      status: "completed",
      duration: 180,
      sentiment: "neutral",
      summary: "Customer called regarding a technical issue with data export. AI provided step-by-step troubleshooting guide. Issue was related to file format compatibility.",
      resolution: "Guided customer to use CSV format instead of XML",
      transcript: [
        { speaker: "ai", text: "Hello! Welcome to Acme Corp support. What can I help you with today?", timestamp: 0 },
        { speaker: "customer", text: "I'm having trouble exporting my data. The export keeps failing.", timestamp: 4 },
        { speaker: "ai", text: "I'm sorry to hear about the export issue. Let me help troubleshoot. What format are you trying to export to — CSV, JSON, or XML?", timestamp: 8 },
        { speaker: "customer", text: "XML format.", timestamp: 15 },
        { speaker: "ai", text: "I see. XML exports can sometimes fail if the data contains special characters. Could you try exporting as CSV instead? It handles all character types and is widely compatible. Go to Settings, then Data Export, and select CSV from the format dropdown.", timestamp: 18 },
        { speaker: "customer", text: "OK let me try that... yes that worked! Thanks.", timestamp: 45 },
      ],
      aiHandled: true,
      startedAt: now - 5 * hour,
      endedAt: now - 5 * hour + 180 * 1000,
    });

    await ctx.db.insert("phoneCalls", {
      orgId,
      customerPhone: "+1-555-0234",
      customerName: "James Wilson",
      direction: "outbound",
      status: "completed",
      duration: 310,
      sentiment: "positive",
      summary: "Proactive outreach to follow up on recent onboarding. Customer expressed satisfaction with the product and asked about upcoming features.",
      resolution: "Successful follow-up, customer satisfaction confirmed",
      aiHandled: true,
      startedAt: now - 8 * hour,
      endedAt: now - 8 * hour + 310 * 1000,
    });

    await ctx.db.insert("phoneCalls", {
      orgId,
      customerPhone: "+1-555-0167",
      customerName: "Patricia Moore",
      direction: "inbound",
      status: "in-progress",
      aiHandled: true,
      startedAt: now - 3 * 60 * 1000,
    });

    await ctx.db.insert("phoneCalls", {
      orgId,
      customerPhone: "+1-555-0289",
      customerName: "Robert Taylor",
      direction: "inbound",
      status: "no-answer",
      aiHandled: true,
      startedAt: now - 1 * hour,
      endedAt: now - 1 * hour + 45 * 1000,
    });

    // Create analytics data (last 7 days)
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now - i * day);
      const dateStr = date.toISOString().split("T")[0]!;
      await ctx.db.insert("analytics", {
        orgId,
        date: dateStr,
        metrics: {
          totalConversations: 25 + Math.floor(Math.random() * 20),
          resolvedConversations: 20 + Math.floor(Math.random() * 15),
          avgResponseTime: 8 + Math.floor(Math.random() * 10),
          avgResolutionTime: 120 + Math.floor(Math.random() * 120),
          customerSatisfaction: 88 + Math.floor(Math.random() * 10),
          aiHandledPercent: 65 + Math.floor(Math.random() * 25),
          totalPhoneCalls: 8 + Math.floor(Math.random() * 10),
          avgCallDuration: 150 + Math.floor(Math.random() * 100),
          messagesCount: 100 + Math.floor(Math.random() * 80),
        },
      });
    }

    // Create knowledge base entries
    await ctx.db.insert("knowledgeBase", {
      orgId,
      title: "Getting Started Guide",
      content: "Welcome to Acme Corp! Here's how to get started with our platform...",
      category: "Onboarding",
      isActive: true,
      createdAt: now - 30 * day,
      updatedAt: now - 5 * day,
    });

    await ctx.db.insert("knowledgeBase", {
      orgId,
      title: "API Documentation",
      content: "Our REST API supports all CRUD operations. Base URL: https://api.acmecorp.com/v1...",
      category: "Technical",
      isActive: true,
      createdAt: now - 25 * day,
      updatedAt: now - 2 * day,
    });

    await ctx.db.insert("knowledgeBase", {
      orgId,
      title: "Billing & Pricing FAQ",
      content: "We offer three plans: Free, Pro ($49/mo), and Enterprise ($199/mo)...",
      category: "Billing",
      isActive: true,
      createdAt: now - 20 * day,
      updatedAt: now - 1 * day,
    });

    return { orgId, message: "Demo data seeded successfully!" };
  },
});

// Get the demo org ID
export const getDemoOrg: RegisteredQuery<"public", {}, Promise<Doc<"organizations"> | null>> = query({
  handler: async (ctx): Promise<Doc<"organizations"> | null> => {
    const org = await ctx.db
      .query("organizations")
      .withIndex("by_slug", (q) => q.eq("slug", "acme-corp"))
      .unique();
    return org;
  },
});
