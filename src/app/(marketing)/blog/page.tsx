import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Calendar, Clock, User } from "lucide-react";

const blogPosts = [
  {
    title: "The Ultimate Guide to AI Tool Subscriptions in 2026",
    excerpt: "Compare the top AI platforms — ChatGPT, Claude, Midjourney, and more — and learn how to save up to 45% on your monthly subscriptions.",
    category: "Guides",
    author: "Sarah Chen",
    date: "May 28, 2026",
    readTime: "8 min read",
    slug: "ultimate-ai-tool-guide-2026",
  },
  {
    title: "ChatGPT Plus vs Claude Pro: Which is Right for You?",
    excerpt: "A head-to-head comparison of the two leading AI assistants, covering pricing, features, use cases, and real-world performance.",
    category: "Comparison",
    author: "Marcus Johnson",
    date: "May 25, 2026",
    readTime: "12 min read",
    slug: "chatgpt-plus-vs-claude-pro",
  },
  {
    title: "How to Maximize Your AI Tools for Content Creation",
    excerpt: "Learn how creators are combining Midjourney, ElevenLabs, and Runway ML to produce stunning content at a fraction of the usual cost.",
    category: "Tutorial",
    author: "Emily Rodriguez",
    date: "May 22, 2026",
    readTime: "6 min read",
    slug: "maximize-ai-content-creation",
  },
  {
    title: "Enterprise AI: Why Teams Are Switching to Reseller Platforms",
    excerpt: "Discover how companies are saving thousands on AI tool subscriptions through centralized management and bulk pricing.",
    category: "Industry",
    author: "David Kim",
    date: "May 19, 2026",
    readTime: "10 min read",
    slug: "enterprise-ai-reseller-platforms",
  },
  {
    title: "Security Best Practices for AI Account Management",
    excerpt: "Tips for keeping your AI tool credentials secure, including password hygiene, 2FA, and understanding encrypted credential storage.",
    category: "Security",
    author: "Priya Patel",
    date: "May 16, 2026",
    readTime: "7 min read",
    slug: "ai-account-security-best-practices",
  },
  {
    title: "The Rise of AI Tool Bundles: Save More, Create More",
    excerpt: "How bundled AI subscriptions are changing the game for creators and businesses looking to access multiple platforms at discounted rates.",
    category: "Trends",
    author: "Sarah Chen",
    date: "May 13, 2026",
    readTime: "5 min read",
    slug: "rise-of-ai-tool-bundles",
  },
  {
    title: "Runway ML Review: Is It Worth It for Video Creators?",
    excerpt: "An in-depth look at Runway ML's features, pricing, and how it compares to other AI video tools on the market.",
    category: "Reviews",
    author: "Marcus Johnson",
    date: "May 10, 2026",
    readTime: "9 min read",
    slug: "runway-ml-review-video-creators",
  },
  {
    title: "Getting Started with Perplexity Pro for Research",
    excerpt: "A beginner's guide to using Perplexity Pro for academic and professional research, with tips on prompts and workflows.",
    category: "Tutorial",
    author: "Priya Patel",
    date: "May 7, 2026",
    readTime: "6 min read",
    slug: "perplexity-pro-research-guide",
  },
];

const categories = ["All", "Guides", "Tutorial", "Comparison", "Industry", "Security", "Trends", "Reviews"];

export default function BlogPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">Blog</Badge>
          <h1 className="font-heading text-4xl font-bold mb-4">
            AI Insights & Guides
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Tips, comparisons, and tutorials to help you get the most from your AI tool subscriptions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={cat === "All" ? "default" : "outline"}
              size="sm"
              className="rounded-full"
            >
              {cat}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {blogPosts.map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`}>
              <Card className="h-full hover:shadow-lg transition-all group">
                <CardContent className="p-6 flex flex-col h-full">
                  <Badge variant="secondary" className="w-fit mb-3">
                    {post.category}
                  </Badge>
                  <h2 className="font-heading text-lg font-semibold mb-2 group-hover:text-accent transition-colors">
                    {post.title}
                  </h2>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
                    {post.excerpt}
                  </p>
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t mt-auto">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {post.author}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {post.date}
                      </span>
                    </div>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {post.readTime}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="text-center mt-12">
          <Button variant="outline" size="lg">
            Load More Articles
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
