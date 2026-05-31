import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
};

export default function TermsPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto prose prose-gray dark:prose-invert">
        <h1 className="font-heading text-3xl font-bold mb-2">Terms of Service</h1>
        <p className="text-muted-foreground text-sm mb-8">Last updated: May 31, 2026</p>

        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or using NexusAI Marketplace, you agree to be bound by these Terms of 
          Service. If you do not agree, do not use our services.
        </p>

        <h2>2. Description of Service</h2>
        <p>
          NexusAI Marketplace resells subscriptions to third-party AI tools. We provide access 
          to accounts that we maintain on behalf of our subscribers. We are not the creator or 
          provider of the underlying AI tools.
        </p>

        <h2>3. Account Registration</h2>
        <p>
          You must provide accurate information when creating an account. You are responsible 
          for maintaining the confidentiality of your credentials and for all activities under 
          your account.
        </p>

        <h2>4. Subscriptions & Billing</h2>
        <p>
          Subscriptions are billed on a monthly or annual basis. You may cancel at any time, 
          and access continues until the end of your billing period. Refunds are handled per 
          our 30-day guarantee policy.
        </p>

        <h2>5. Prohibited Uses</h2>
        <p>
          You agree not to share credentials, resell access, use the service for illegal 
          purposes, or violate the terms of service of the underlying AI tool providers.
        </p>

        <h2>6. Limitation of Liability</h2>
        <p>
          NexusAI is not liable for any indirect, incidental, or consequential damages arising 
          from your use of the platform or the underlying AI tools.
        </p>

        <h2>7. Termination</h2>
        <p>
          We reserve the right to suspend or terminate accounts that violate these terms, 
          engage in fraudulent activity, or otherwise abuse our platform.
        </p>

        <h2>8. Changes to Terms</h2>
        <p>
          We may update these terms at any time. Continued use after changes constitutes 
          acceptance of the new terms. We will notify you of material changes via email.
        </p>

        <h2>9. Contact</h2>
        <p>
          For questions about these terms, contact us at legal@nexusai.app.
        </p>
      </div>
    </div>
  );
}
