import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // --- Core Entities ---
  organizations: defineTable({
    name: v.string(),
    slug: v.string(),
    plan: v.union(v.literal("free"), v.literal("pro"), v.literal("enterprise")),
    clerkId: v.optional(v.string()),
    settings: v.object({
      aiEnabled: v.boolean(),
      aiModel: v.string(),
      welcomeMessage: v.string(),
      brandColor: v.string(),
      widgetPosition: v.union(v.literal("bottom-right"), v.literal("bottom-left")),
    }),
    createdAt: v.number(),
  }).index("by_slug", ["slug"])
    .index("by_clerk_id", ["clerkId"]),

  users: defineTable({
    name: v.string(),
    email: v.string(),
    clerkId: v.optional(v.string()),
    orgId: v.optional(v.id("organizations")), // Optional for compatibility
    role: v.union(v.literal("admin"), v.literal("agent"), v.literal("viewer")),
    status: v.union(v.literal("online"), v.literal("away"), v.literal("offline")),
    lastActiveAt: v.number(),
  }).index("by_org", ["orgId"]),

  conversations: defineTable({
    orgId: v.optional(v.id("organizations")),
    organizationId: v.optional(v.string()), // Legacy compatibility
    threadId: v.optional(v.string()),
    contactSessionId: v.optional(v.id("contactSessions")),
    customerId: v.optional(v.string()),
    customerName: v.optional(v.string()),
    customerEmail: v.optional(v.string()),
    channel: v.union(v.literal("chat"), v.literal("phone")),
    status: v.union(
      v.literal("unresolved"),
      v.literal("escalated"),
      v.literal("resolved"),
      v.literal("active"),
      v.literal("waiting")
    ),
    assignedTo: v.optional(v.id("users")),
    isAiHandled: v.boolean(),
    subject: v.optional(v.string()),
    priority: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("urgent")),
    sentiment: v.optional(v.string()),
    lastMessageAt: v.number(),
    createdAt: v.number(),
    resolvedAt: v.optional(v.number()),
  })
    .index("by_org", ["orgId"])
    .index("by_organization_id", ["organizationId"])
    .index("by_status_and_organization_id", ["status", "organizationId"])
    .index("by_org_status", ["orgId", "status"])
    .index("by_thread_id", ["threadId"])
    .index("by_contact_session_id", ["contactSessionId"]),

  messages: defineTable({
    conversationId: v.id("conversations"),
    orgId: v.optional(v.id("organizations")),
    organizationId: v.optional(v.string()),
    content: v.string(),
    sender: v.union(v.literal("customer"), v.literal("ai"), v.literal("agent")),
    senderName: v.string(),
    isAiGenerated: v.boolean(),
    metadata: v.optional(
      v.object({
        confidence: v.optional(v.number()),
        sources: v.optional(v.array(v.string())),
        suggestedActions: v.optional(v.array(v.string())),
      })
    ),
    createdAt: v.number(),
  })
    .index("by_conversation", ["conversationId"])
    .index("by_org", ["orgId"])
    .index("by_organization_id", ["organizationId"]),

  phoneCalls: defineTable({
    orgId: v.id("organizations"),
    customerPhone: v.string(),
    customerName: v.optional(v.string()),
    direction: v.union(v.literal("inbound"), v.literal("outbound")),
    status: v.union(
      v.literal("in-progress"),
      v.literal("completed"),
      v.literal("failed"),
      v.literal("no-answer")
    ),
    duration: v.optional(v.number()),
    sentiment: v.optional(v.string()),
    summary: v.optional(v.string()),
    resolution: v.optional(v.string()),
    transcript: v.optional(
      v.array(
        v.object({
          speaker: v.union(v.literal("ai"), v.literal("customer")),
          text: v.string(),
          timestamp: v.number(),
        })
      )
    ),
    aiHandled: v.boolean(),
    vapiCallId: v.optional(v.string()),
    startedAt: v.number(),
    endedAt: v.optional(v.number()),
  })
    .index("by_org", ["orgId"])
    .index("by_status", ["status"])
    .index("by_org_status", ["orgId", "status"]),

  analytics: defineTable({
    orgId: v.id("organizations"),
    date: v.string(),
    metrics: v.object({
      totalConversations: v.number(),
      resolvedConversations: v.number(),
      avgResponseTime: v.number(),
      avgResolutionTime: v.number(),
      customerSatisfaction: v.number(),
      aiHandledPercent: v.number(),
      totalPhoneCalls: v.number(),
      avgCallDuration: v.number(),
      messagesCount: v.number(),
    }),
  }).index("by_org_date", ["orgId", "date"]),

  knowledgeBase: defineTable({
    orgId: v.id("organizations"),
    title: v.string(),
    content: v.string(),
    category: v.optional(v.string()),
    isActive: v.boolean(),
    embedding: v.optional(v.array(v.float64())),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_org", ["orgId"])
    .vectorIndex("by_embedding", {
      vectorField: "embedding",
      dimensions: 1536,
      filterFields: ["orgId"],
    }),

  contactSessions: defineTable({
    name: v.string(),
    email: v.string(),
    organizationId: v.string(),
    expiresAt: v.number(),
    metadata: v.optional(v.object({
      userAgent: v.optional(v.string()),
      language: v.optional(v.string()),
      languages: v.optional(v.string()),
      platform: v.optional(v.string()),
      vendor: v.optional(v.string()),
      screenResolution: v.optional(v.string()),
      viewportSize: v.optional(v.string()),
      timezone: v.optional(v.string()),
      timezoneOffset: v.optional(v.number()),
      cookieEnabled: v.optional(v.boolean()),
      referrer: v.optional(v.string()),
      currentUrl: v.optional(v.string()),
    }))
  })
  .index("by_organization_id", ["organizationId"])
  .index("by_expires_at", ["expiresAt"]),

  plugins: defineTable({
    organizationId: v.string(),
    service: v.union(v.literal("vapi")),
    secretName: v.string(),
    secretValue: v.optional(v.string()),
  })
    .index("by_organization_id_and_service", ["organizationId", "service"]),

  subscriptions: defineTable({
    organizationId: v.string(),
    status: v.string(),
  }).index("by_organization_id", ["organizationId"]),

  widgetSettings: defineTable({
    organizationId: v.string(),
    greetMessage: v.string(),
    defaultSuggestions: v.object({
      suggestion1: v.optional(v.string()),
      suggestion2: v.optional(v.string()),
      suggestion3: v.optional(v.string()),
    }),
    vapiSettings: v.object({
      assistantId: v.optional(v.string()),
      phoneNumber: v.optional(v.string()),
    }),
  }).index("by_organization_id", ["organizationId"]),
});
