import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowRight, Shield, Zap, Users, Globe } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="font-heading text-4xl font-bold mb-4">
            Making AI Accessible for Everyone
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            NexusAI Marketplace was built to solve a simple problem: premium AI tools should be 
            affordable and accessible, without compromising on security or quality.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
          {[
            { icon: Users, value: "5,000+", label: "Active Users" },
            { icon: Shield, value: "99.9%", label: "Uptime" },
            { icon: Zap, value: "<2min", label: "Fulfillment" },
            { icon: Globe, value: "50+", label: "Countries" },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div key={stat.label} className="text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 mb-3">
                  <Icon className="h-6 w-6 text-accent" />
                </div>
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            );
          })}
        </div>

        <div className="space-y-12">
          <section>
            <h2 className="font-heading text-2xl font-bold mb-4">Our Story</h2>
            <p className="text-muted-foreground leading-relaxed">
              NexusAI was founded in 2025 by a team of developers and AI enthusiasts who were 
              frustrated by the rising costs of AI tool subscriptions. We realized that by pooling 
              resources and negotiating bulk rates, we could offer the same premium tools at 
              significantly lower prices — without sacrificing quality or security.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl font-bold mb-4">Our Mission</h2>
            <p className="text-muted-foreground leading-relaxed">
              We believe AI tools should be accessible to everyone, not just large enterprises 
              with unlimited budgets. Our mission is to democratize access to premium AI 
              technology while maintaining the highest standards of security and reliability.
            </p>
          </section>

          <section>
            <h2 className="font-heading text-2xl font-bold mb-4">Why NexusAI?</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: "Enterprise Security", desc: "AES-256-GCM encrypted credentials, RLS-protected data, and strict access controls." },
                { title: "Instant Fulfillment", desc: "Automated account provisioning within seconds of payment confirmation." },
                { title: "Premium Support", desc: "Dedicated support team with <2hr response SLA for priority customers." },
                { title: "Best Prices", desc: "Exclusive bulk rates passed directly to you. Save up to 45% off retail." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border p-6">
                  <h3 className="font-heading font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="text-center mt-16 bg-muted/30 rounded-xl p-12">
          <h2 className="font-heading text-2xl font-bold mb-3">
            Ready to Get Started?
          </h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Join thousands of satisfied users saving on premium AI tools.
          </p>
          <Button size="lg" asChild>
            <Link href="/shop">
              Browse Plans
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
