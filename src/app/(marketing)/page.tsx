import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { HotProducts } from "@/components/marketing/hot-products";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  HeadphonesIcon,
  Lock,
  Package,
  Rocket,
  Shield,
  Star,
  Users,
  Zap,
} from "lucide-react";

const featuredTools = [
  { name: "ChatGPT Plus", category: "Productivity", price: "$20/mo", subscribers: "2,847" },
  { name: "Claude Pro", category: "Research", price: "$18/mo", subscribers: "1,234" },
  { name: "Midjourney", category: "Creative", price: "$28/mo", subscribers: "3,456" },
  { name: "Perplexity Pro", category: "Research", price: "$15/mo", subscribers: "892" },
  { name: "Runway ML", category: "Video", price: "$22/mo", subscribers: "567" },
  { name: "ElevenLabs", category: "Audio", price: "$12/mo", subscribers: "723" },
];

const testimonials = [
  {
    name: "Sarah Chen",
    role: "Content Creator",
    content:
      "NexusAI saved me over $40/month on the tools I already use. The setup was instant and the dashboard is beautiful.",
    rating: 5,
  },
  {
    name: "Marcus Johnson",
    role: "Software Engineer",
    content:
      "I needed access to multiple AI tools for my workflow. NexusAI made it simple and affordable. Highly recommend.",
    rating: 5,
  },
  {
    name: "Emily Rodriguez",
    role: "Digital Marketer",
    content:
      "The bundle deals are incredible. I'm paying 30% less for the tools my team uses daily. Game changer for our agency.",
    rating: 5,
  },
  {
    name: "David Kim",
    role: "Researcher",
    content:
      "Enterprise-grade security and instant access. The credential management is seamless. Exactly what we needed.",
    rating: 4,
  },
  {
    name: "Priya Patel",
    role: "Designer",
    content: "From signup to accessing Midjourney in under 5 minutes. The referral program is a nice bonus too.",
    rating: 5,
  },
];

const faqs = [
  {
    q: "How does NexusAI work?",
    a: "Browse our catalog of AI tools, select a plan, and complete checkout. We handle account provisioning behind the scenes. You'll receive credentials in your dashboard within minutes.",
  },
  {
    q: "Are these official accounts?",
    a: "Yes, all accounts are legitimate subscriptions to the respective services. We purchase and manage accounts in bulk to offer you discounted rates.",
  },
  {
    q: "Is my data secure?",
    a: "Absolutely. We use AES-256-GCM encryption for all credentials, enforce strict access controls, and never share your personal information with third parties.",
  },
  {
    q: "Can I use my existing account?",
    a: "NexusAI provides dedicated accounts for each subscription. You'll receive unique credentials that are yours for the duration of your subscription.",
  },
  {
    q: "What happens if an account stops working?",
    a: "We monitor account health 24/7. If an issue arises, we automatically replace the account and notify you. Our support team is available 24/7 for urgent issues.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes, you can cancel your subscription at any time from your dashboard. Access continues until the end of your billing period. No cancellation fees.",
  },
  {
    q: "Do you offer refunds?",
    a: "Yes, we offer a 30-day money-back guarantee if you experience any issues we can't resolve within 48 hours.",
  },
  {
    q: "How do team/enterprise plans work?",
    a: "Enterprise plans allow you to purchase multiple seats under a single subscription. Each team member gets their own credentials with centralized billing.",
  },
  {
    q: "What payment methods do you accept?",
    a: "We accept all major credit cards, PayPal, and various local payment methods through Lemon Squeezy, our merchant of record.",
  },
  {
    q: "Is there a discount for annual billing?",
    a: "Yes! Annual plans give you 2 months free compared to monthly billing. You'll see the savings clearly displayed on each product page.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col gap-0">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 pt-20 pb-16 md:pt-28 md:pb-24">
        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent" />
        <div className="container mx-auto relative">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-4 px-4 py-1.5 text-sm">
              2,847+ Active Subscribers
            </Badge>
            <h1 className="font-heading text-4xl font-bold tracking-tight md:text-6xl">
              Premium AI Tools.
              <br />
              <span className="text-accent">Discounted Access.</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground md:text-xl max-w-2xl mx-auto">
              Access ChatGPT Plus, Claude Pro, Midjourney, and more at exclusive rates.
              Enterprise-grade security with instant automated fulfillment.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" asChild className="text-base px-8">
                <Link href="/shop">
                  Browse AI Plans
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="text-base px-8">
                <Link href="/register">
                  Get First Month Free
                </Link>
              </Button>
            </div>
            <div className="mt-8 flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Lock className="h-4 w-4" />
                SSL Secured
              </div>
              <div className="flex items-center gap-1.5">
                <Rocket className="h-4 w-4" />
                Instant Delivery
              </div>
              <div className="flex items-center gap-1.5">
                <Shield className="h-4 w-4" />
                30-Day Guarantee
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* As Seen On */}
      <section className="border-y bg-muted/30 py-8">
        <div className="container mx-auto px-4">
          <p className="text-center text-xs font-medium text-muted-foreground mb-4 uppercase tracking-wider">
            As featured in
          </p>
          <div className="flex flex-wrap items-center justify-center gap-8 opacity-50">
            {["TechCrunch", "ProductHunt", "The Verge", "Wired", "TechRadar"].map((name) => (
              <span key={name} className="font-heading text-lg font-bold text-muted-foreground">
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Tools Grid */}
      <section className="px-4 py-16 md:py-24">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">
              Popular AI Tools
            </h2>
            <p className="mt-3 text-muted-foreground max-w-xl mx-auto">
              Start with industry-leading AI platforms. All plans include instant setup and dedicated support.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredTools.map((tool) => (
              <Card key={tool.name} className="group hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-heading font-semibold text-lg">{tool.name}</h3>
                      <p className="text-sm text-muted-foreground">{tool.category}</p>
                    </div>
                    <Badge variant="secondary">{tool.price}</Badge>
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {tool.subscribers}
                    </div>
                    <Button variant="ghost" size="sm" asChild className="group-hover:translate-x-0.5 transition-transform">
                      <Link href={`/shop/${tool.name.toLowerCase().replace(/\s+/g, "-")}`}>
                        View Plan
                        <ChevronRight className="ml-1 h-4 w-4" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="text-center mt-8">
            <Button variant="outline" asChild>
              <Link href="/shop">
                View All Plans
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-muted/30 px-4 py-16 md:py-24">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">
              How It Works
            </h2>
            <p className="mt-3 text-muted-foreground">
              Get started with NexusAI in three simple steps
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "01",
                icon: Package,
                title: "Browse & Select",
                description: "Choose from our curated catalog of premium AI tools. Compare plans and pick what works for you.",
              },
              {
                step: "02",
                icon: CreditCard,
                title: "Pay & Subscribe",
                description: "Secure checkout through Lemon Squeezy. We handle all the complexity — taxes, invoicing, and compliance.",
              },
              {
                step: "03",
                icon: Zap,
                title: "Instant Access",
                description: "Credentials delivered to your dashboard within minutes. Start using your tools immediately.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent/10 mb-6">
                    <Icon className="h-8 w-8 text-accent" />
                  </div>
                  <div className="text-sm font-medium text-accent mb-2">
                    Step {item.step}
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why NexusAI */}
      <section className="px-4 py-16 md:py-24">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">
              Why Choose NexusAI?
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Shield,
                title: "Enterprise Security",
                description: "AES-256 encrypted credentials, RLS-protected data, and strict access controls. Your information stays safe.",
              },
              {
                icon: Zap,
                title: "Automated Fulfillment",
                description: "No waiting. Our system automatically provisions accounts within seconds of payment confirmation.",
              },
              {
                icon: HeadphonesIcon,
                title: "Priority Support",
                description: "Dedicated support team with &lt;2hr response SLA. Add-on priority tier available for $9.99/mo.",
              },
              {
                icon: BarChart3,
                title: "Transparent Pricing",
                description: "No hidden fees. See exactly what you save compared to buying direct from each provider.",
              },
              {
                icon: Users,
                title: "Team Plans",
                description: "Centralized billing for teams. Manage 5, 10, or 25 seats under a single subscription.",
              },
              {
                icon: Star,
                title: "Referral Rewards",
                description: "Earn 15% recurring commission for 12 months on every friend you refer to NexusAI.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex flex-col items-center text-center p-6">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent/10 mb-4">
                    <Icon className="h-6 w-6 text-accent" />
                  </div>
                  <h3 className="font-heading text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Hot Products Carousel */}
      <HotProducts />

      {/* Pricing Comparison */}
      <section className="bg-muted/30 px-4 py-16 md:py-24">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">
              Save vs. Buying Direct
            </h2>
            <p className="mt-3 text-muted-foreground">
              We negotiate bulk rates so you don't have to
            </p>
          </div>
          <div className="overflow-hidden rounded-xl border">
            <table className="w-full">
              <thead>
                <tr className="bg-muted">
                  <th className="px-6 py-4 text-left font-medium">Tool</th>
                  <th className="px-6 py-4 text-left font-medium">Retail Price</th>
                  <th className="px-6 py-4 text-left font-medium">NexusAI Price</th>
                  <th className="px-6 py-4 text-left font-medium">You Save</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {[
                  { tool: "ChatGPT Plus", retail: "$20/mo", nexus: "$16/mo", save: "20%" },
                  { tool: "Claude Pro", retail: "$20/mo", nexus: "$18/mo", save: "10%" },
                  { tool: "Midjourney", retail: "$30/mo", nexus: "$28/mo", save: "7%" },
                  { tool: "Perplexity Pro", retail: "$20/mo", nexus: "$15/mo", save: "25%" },
                  { tool: "Runway ML", retail: "$28/mo", nexus: "$22/mo", save: "21%" },
                  { tool: "ElevenLabs", retail: "$22/mo", nexus: "$12/mo", save: "45%" },
                ].map((row) => (
                  <tr key={row.tool} className="hover:bg-muted/50">
                    <td className="px-6 py-4 font-medium">{row.tool}</td>
                    <td className="px-6 py-4 text-muted-foreground line-through">{row.retail}</td>
                    <td className="px-6 py-4 text-accent font-semibold">{row.nexus}</td>
                    <td className="px-6 py-4">
                      <Badge variant="secondary" className="bg-green-500/10 text-green-600">
                        Save {row.save}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="px-4 py-16 md:py-24">
        <div className="container mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">
              Loved by Thousands
            </h2>
            <p className="mt-3 text-muted-foreground">
              See what our subscribers are saying
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {testimonials.map((t) => (
              <Card key={t.name}>
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-4 w-4 ${i < t.rating ? "fill-gold text-gold" : "text-muted"}`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">"{t.content}"</p>
                  <div>
                    <p className="text-sm font-semibold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-muted/30 px-4 py-16 md:py-24">
        <div className="container mx-auto max-w-3xl">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold md:text-4xl">
              Frequently Asked Questions
            </h2>
          </div>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Email Capture */}
      <section className="px-4 py-16 md:py-24">
        <div className="container mx-auto max-w-xl text-center">
          <h2 className="font-heading text-3xl font-bold md:text-4xl mb-4">
            Get First Month Free
          </h2>
          <p className="text-muted-foreground mb-8">
            Join the newsletter and get your first month free on any plan. Exclusive offers and AI tips in your inbox.
          </p>
          <form className="flex gap-3">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <Button type="submit" size="lg">
              Get Free Month
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </div>
      </section>
    </div>
  );
}
