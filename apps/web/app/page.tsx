import Link from "next/link";
import { Sparkles, MessageSquare, Phone, BarChart3, Bot, ChevronRight } from "lucide-react";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Home() {
  const { userId } = await auth();

  if (userId) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-gradient-to-b from-primary/10 to-transparent blur-3xl -z-10" />
      <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-blue-500/5 rounded-full blur-[120px] -z-10 animate-pulse-soft" />
      <div className="absolute top-[20%] -right-[10%] w-[30%] h-[30%] bg-indigo-500/5 rounded-full blur-[120px] -z-10 animate-pulse-soft" style={{ animationDelay: '1s' }} />

      {/* Navigation */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold font-heading text-lg">NexusAI</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/sign-in" className="text-sm font-medium hover:text-primary transition-colors">
            Login
          </Link>
          <Link
            href="/sign-up"
            className="px-4 py-2 rounded-lg gradient-primary text-white text-sm font-semibold hover:shadow-lg hover:shadow-primary/30 transition-all"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 py-20 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-8 animate-fade-in">
          <Sparkles className="w-4 h-4" /> Introducing Echo Architecture
        </div>
        
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight font-heading mb-6 max-w-4xl leading-tight">
          B2B Support, Powered by <span className="gradient-text">Autonomous AI</span>
        </h1>
        
        <p className="text-xl text-muted-foreground mb-10 max-w-2xl leading-relaxed">
          Resolve customer issues instantly across chat and phone. Our RAG-powered agents learn your knowledge base and handle Tier 1 support perfectly.
        </p>
        
        <div className="flex items-center gap-4 mb-20">
          <Link
            href="/sign-up"
            className="flex items-center gap-2 px-6 py-3 rounded-xl gradient-primary text-white font-semibold hover:shadow-xl hover:shadow-primary/30 transition-all group scale-105"
          >
            Start Free Trial
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <Link
            href="#features"
            className="px-6 py-3 rounded-xl bg-muted font-medium hover:bg-muted/80 transition-colors"
          >
            View Features
          </Link>
        </div>

        {/* Feature Grid */}
        <div id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full text-left">
          <div className="glass-card p-6 card-hover">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6 text-blue-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Smart Chat Widget</h3>
            <p className="text-sm text-muted-foreground">Embed our customizable chat widget on your site. AI dynamically resolves common questions immediately.</p>
          </div>
          
          <div className="glass-card p-6 card-hover">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
              <Phone className="w-6 h-6 text-emerald-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Vapi Phone Calls</h3>
            <p className="text-sm text-muted-foreground">Give your customers a real phone number. Our conversational AI handles voice support flawlessly.</p>
          </div>

          <div className="glass-card p-6 card-hover">
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center mb-4">
              <Bot className="w-6 h-6 text-amber-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">RAG Knowledge Base</h3>
            <p className="text-sm text-muted-foreground">Vector embeddings allow the AI to read your documentation and provide highly-accurate contextual answers.</p>
          </div>

          <div className="glass-card p-6 card-hover">
            <div className="w-12 h-12 rounded-xl bg-pink-500/10 flex items-center justify-center mb-4">
              <BarChart3 className="w-6 h-6 text-pink-500" />
            </div>
            <h3 className="text-lg font-semibold mb-2">Real-time Dashboard</h3>
            <p className="text-sm text-muted-foreground">Monitor AI conversations live. Intercept chats, view call transcripts, and track analytics in a premium dashboard.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
