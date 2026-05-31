import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cookie Policy",
};

export default function CookiesPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto prose prose-gray dark:prose-invert">
        <h1 className="font-heading text-3xl font-bold mb-2">Cookie Policy</h1>
        <p className="text-muted-foreground text-sm mb-8">Last updated: May 31, 2026</p>

        <h2>1. What Are Cookies</h2>
        <p>
          Cookies are small text files stored on your device when you visit a website. They help 
          us provide a better experience by remembering your preferences and understanding how 
          you use our platform.
        </p>

        <h2>2. How We Use Cookies</h2>
        <p>
          We use the following types of cookies:
        </p>
        <ul>
          <li><strong>Essential cookies</strong> — Required for authentication, security, and basic functionality</li>
          <li><strong>Analytics cookies</strong> — Help us understand how visitors interact with our platform</li>
          <li><strong>Preference cookies</strong> — Remember your settings (theme, language, etc.)</li>
        </ul>

        <h2>3. Third-Party Cookies</h2>
        <p>
          We use limited third-party cookies from:
        </p>
        <ul>
          <li><strong>Vercel Analytics</strong> — Anonymous usage analytics</li>
          <li><strong>Sentry</strong> — Error tracking and performance monitoring</li>
          <li><strong>Lemon Squeezy</strong> — Payment processing (checkout page only)</li>
        </ul>

        <h2>4. Managing Cookies</h2>
        <p>
          You can control cookies through your browser settings. Disabling certain cookies may 
          affect platform functionality. To learn more about managing cookies, visit 
          <a href="https://www.aboutcookies.org" target="_blank" rel="noreferrer"> aboutcookies.org</a>.
        </p>

        <h2>5. Contact</h2>
        <p>
          For cookie-related questions, contact us at privacy@nexusai.app.
        </p>
      </div>
    </div>
  );
}
