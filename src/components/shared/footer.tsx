import Link from "next/link";

const footerLinks = {
  Products: [
    { href: "/shop", label: "All Plans" },
    { href: "/shop?category=productivity", label: "Productivity" },
    { href: "/shop?category=creative", label: "Creative" },
    { href: "/shop?category=research", label: "Research" },
    { href: "/shop?category=code", label: "Code" },
    { href: "/shop?category=video", label: "Video" },
    { href: "/shop?category=audio", label: "Audio" },
  ],
  Company: [
    { href: "/blog", label: "Blog" },
    { href: "/about", label: "About Us" },
    { href: "/contact", label: "Contact" },
  ],
  Support: [
    { href: "/dashboard/support", label: "Submit Ticket" },
    { href: "/legal/privacy", label: "Privacy Policy" },
    { href: "/legal/terms", label: "Terms of Service" },
    { href: "/legal/cookies", label: "Cookie Policy" },
  ],
  Community: [
    { href: "/dashboard/referrals", label: "Referral Program" },
    { href: "/blog", label: "Blog" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t bg-muted/50">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h3 className="font-heading text-sm font-semibold mb-3">{title}</h3>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 pt-8 border-t">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
                N
              </div>
              <span className="font-heading text-lg font-bold">NexusAI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} NexusAI Marketplace. All rights reserved.
            </p>
            <div className="flex gap-4">
              <Link href="/legal/privacy" className="text-xs text-muted-foreground hover:text-foreground">
                Privacy
              </Link>
              <Link href="/legal/terms" className="text-xs text-muted-foreground hover:text-foreground">
                Terms
              </Link>
              <Link href="/legal/cookies" className="text-xs text-muted-foreground hover:text-foreground">
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
