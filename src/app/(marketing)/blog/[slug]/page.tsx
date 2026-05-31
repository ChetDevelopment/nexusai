import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Calendar, Clock, User, ArrowRight } from "lucide-react";

const blogPosts: Record<string, {
  title: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  content: string[];
}> = {
  "ultimate-ai-tool-guide-2026": {
    title: "The Ultimate Guide to AI Tool Subscriptions in 2026",
    category: "Guides",
    author: "Sarah Chen",
    date: "May 28, 2026",
    readTime: "8 min read",
    content: [
      "The AI landscape has evolved dramatically over the past few years. With dozens of premium AI platforms available, choosing the right subscription can be overwhelming — and expensive if you're paying retail for each one.",
      "That's where NexusAI comes in. By leveraging bulk purchasing power, we're able to offer the same premium AI tools at a fraction of the retail price. Here's everything you need to know about navigating AI subscriptions in 2026.",
      "ChatGPT Plus remains the go-to for general-purpose AI assistance, with GPT-4o powering conversations, coding, and analysis. Claude Pro excels at longer-form content and research tasks, while Perplexity Pro has become indispensable for real-time research with citations.",
      "For creative work, Midjourney leads in image generation quality, Runway ML dominates video AI, and ElevenLabs sets the standard for voice synthesis. The key is finding the right combination for your workflow — and getting them at the best possible price.",
      "With NexusAI's bundle packages, you can save up to 30% compared to buying each subscription directly. Enterprise plans with centralized billing make team management seamless, and our referral program lets you earn 15% recurring commission.",
    ],
  },
};

interface BlogPostPageProps {
  params: Promise<{ slug: string }>;
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = blogPosts[slug];

  if (!post) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <article className="max-w-3xl mx-auto">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        <Badge variant="secondary" className="mb-4">{post.category}</Badge>
        <h1 className="font-heading text-3xl md:text-4xl font-bold mb-4">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-8">
          <span className="flex items-center gap-1.5">
            <User className="h-4 w-4" />
            {post.author}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4" />
            {post.date}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {post.readTime}
          </span>
        </div>

        <Separator className="mb-8" />

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-6">
          {post.content.map((paragraph, i) => (
            <p key={i} className="text-muted-foreground leading-relaxed">
              {paragraph}
            </p>
          ))}
        </div>

        <Separator className="my-12" />

        <div className="bg-muted/30 rounded-xl p-8 text-center">
          <h2 className="font-heading text-2xl font-bold mb-3">
            Ready to Save on AI Tools?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Get access to premium AI platforms at exclusive rates. Instant delivery, enterprise security.
          </p>
          <Button size="lg" asChild>
            <Link href="/shop">
              Browse Plans
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
}
