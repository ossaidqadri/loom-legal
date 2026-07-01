import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Loom Legal",
  description:
    "Terms of service for using the Loom Legal legal document management platform",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-12 text-center">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Terms of Service
          </h1>
          <p className="text-muted-foreground text-lg">
            Last updated: October 20, 2025
          </p>
        </div>

        <div className="prose prose-invert max-w-none">
          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              1. Introduction
            </h2>
            <p className="text-foreground mb-4">
              These Terms of Service ("Terms") govern your access to and use of
              Loom Legal ("Service"), provided by Loom Legal Solutions ("Company",
              "we", "us", or "our"). By accessing or using the Service, you
              agree to be bound by these Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              2. Use License
            </h2>
            <p className="text-foreground mb-4">
              We grant you a limited, non-exclusive, non-transferable license to
              access and use the Service for your internal business purposes in
              accordance with these Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              3. User Accounts
            </h2>
            <p className="text-foreground mb-4">
              When you create an account with us, you must provide accurate and
              complete information. You are responsible for safeguarding your
              account and for any activities that occur under your account.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              4. Prohibited Uses
            </h2>
            <p className="text-foreground mb-4">
              You may not use the Service for any illegal purpose or in
              violation of any laws or regulations. This includes but is not
              limited to uploading illegal content or engaging in unauthorized
              access to data.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              5. Intellectual Property
            </h2>
            <p className="text-foreground mb-4">
              The Service and its original content, features, and functionality
              are owned by Loom Legal Solutions and are protected by
              international copyright and intellectual property laws.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              6. Termination
            </h2>
            <p className="text-foreground mb-4">
              We may terminate or suspend your account and access to the Service
              immediately, without prior notice, for any reason whatsoever,
              including without limitation if you breach these Terms.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              7. Limitation of Liability
            </h2>
            <p className="text-foreground mb-4">
              In no event shall Loom Legal, nor its directors, employees, partners,
              agents, suppliers, or affiliates, be liable for any indirect,
              incidental, special, consequential or punitive damages, including
              without limitation, loss of profits, data, use, goodwill, or other
              intangible losses.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              8. Changes to Terms
            </h2>
            <p className="text-foreground mb-4">
              We reserve the right to modify or replace these Terms at any time.
              If a revision is material, we will provide at least 30 days'
              notice prior to any new terms taking effect.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-semibold text-foreground mb-4">
              9. Contact Us
            </h2>
            <p className="text-foreground mb-4">
              If you have any questions about these Terms, please contact us at
              support@lexa-legal.com or through our support system.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
