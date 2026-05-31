import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-3xl mx-auto prose prose-gray dark:prose-invert">
        <h1 className="font-heading text-3xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground text-sm mb-8">Last updated: May 31, 2026</p>

        <h2>1. Information We Collect</h2>
        <p>
          We collect information you provide directly to us, including your name, email address, 
          and payment information when you create an account or make a purchase. We also collect 
          usage data to improve our services.
        </p>

        <h2>2. How We Use Your Information</h2>
        <p>
          We use your information to provide and maintain our services, process transactions, 
          send transactional emails, communicate with you about your account, and improve our platform.
        </p>

        <h2>3. Data Security</h2>
        <p>
          We implement AES-256-GCM encryption for all sensitive credentials, enforce strict 
          access controls through Row Level Security, and use encrypted connections throughout. 
          Our security measures are designed to protect your data against unauthorized access.
        </p>

        <h2>4. Data Sharing</h2>
        <p>
          We do not sell your personal information. We may share data with service providers 
          (payment processors, email providers) who help us operate our platform. All providers 
          are bound by data processing agreements.
        </p>

        <h2>5. Your Rights</h2>
        <p>
          You have the right to access, correct, or delete your personal data. You can export 
          your data from your dashboard settings or contact us at privacy@nexusai.app.
        </p>

        <h2>6. Cookies</h2>
        <p>
          We use essential cookies for authentication and security. Analytics cookies help us 
          improve our platform. You can manage cookie preferences in your browser settings.
        </p>

        <h2>7. Contact</h2>
        <p>
          For privacy-related inquiries, contact us at privacy@nexusai.app.
        </p>
      </div>
    </div>
  );
}
