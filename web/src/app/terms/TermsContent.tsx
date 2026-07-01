"use client";

import { useStore } from "@nanostores/react";
import dynamic from "next/dynamic";
import { $auth } from "@/state/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useDocumentUpload } from "@/hooks/use-document-upload";
import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";

// Lazy load heavy components
const ReactHome = dynamic(() => import("@/components/home"), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  ),
});

const LiveFoldersView = dynamic(
  () =>
    import("@/components/shared/ui/live-folders-view").then((m) => ({
      default: m.LiveFoldersView,
    })),
  { ssr: false },
);

const LiveListView = dynamic(
  () =>
    import("@/components/shared/ui/live-list-view").then((m) => ({
      default: m.LiveListView,
    })),
  { ssr: false },
);

const Banner = dynamic(
  () => import("@/components/home/banner").then((m) => ({ default: m.Banner })),
  { ssr: false },
);

export default function TermsPageContent() {
  const router = useRouter();
  const authState = useStore($auth);
  const [showBanner, setShowBanner] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [isDragOver, setIsDragOver] = useState(false);
  const [_dragCounter, setDragCounter] = useState(0);
  const { uploadFiles, isUploading, uploadingFiles } = useDocumentUpload();

  useEffect(() => {
    // Give auth state time to initialize
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    // Don't redirect while still checking
    if (isChecking) return;

    // Check if user is authenticated
    if (!authState.user && !authState.isLoading) {
      router.push("/auth/login");
      return;
    }

    if (authState.user) {
      // Check if banner should be shown (check cookie)
      const bannerClosed = document.cookie.includes("lx.popups.0152.cl=true");
      setShowBanner(!bannerClosed);
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  // Show loading while checking auth
  if (isChecking || authState.isLoading || !authState.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <ReactHome pathname="/terms">
      <div className={cn("px-2 md:px-4 pb-8 md:pb-12 relative")}>
        <div className="mx-auto max-w-7xl flex flex-col gap-y-10 md:gap-y-12">
          <div className="container mx-auto px-4 max-w-4xl py-12">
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
                  These Terms of Service ("Terms") govern your access to and use
                  of Loom Legal ("Service"), provided by Loom Legal Solutions
                  ("Company", "we", "us", or "our"). By accessing or using the
                  Service, you agree to be bound by these Terms.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  2. Use License
                </h2>
                <p className="text-foreground mb-4">
                  We grant you a limited, non-exclusive, non-transferable
                  license to access and use the Service for your internal
                  business purposes in accordance with these Terms.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  3. User Accounts
                </h2>
                <p className="text-foreground mb-4">
                  When you create an account with us, you must provide accurate
                  and complete information. You are responsible for safeguarding
                  your account and for any activities that occur under your
                  account.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  4. Prohibited Uses
                </h2>
                <p className="text-foreground mb-4">
                  You may not use the Service for any illegal purpose or in
                  violation of any laws or regulations. This includes but is not
                  limited to uploading illegal content or engaging in
                  unauthorized access to data.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  5. Intellectual Property
                </h2>
                <p className="text-foreground mb-4">
                  The Service and its original content, features, and
                  functionality are owned by Loom Legal Solutions and are
                  protected by international copyright and intellectual property
                  laws.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  6. Termination
                </h2>
                <p className="text-foreground mb-4">
                  We may terminate or suspend your account and access to the
                  Service immediately, without prior notice, for any reason
                  whatsoever, including without limitation if you breach these
                  Terms.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  7. Limitation of Liability
                </h2>
                <p className="text-foreground mb-4">
                  In no event shall Loom Legal, nor its directors, employees,
                  partners, agents, suppliers, or affiliates, be liable for any
                  indirect, incidental, special, consequential or punitive
                  damages, including without limitation, loss of profits, data,
                  use, goodwill, or other intangible losses.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  8. Changes to Terms
                </h2>
                <p className="text-foreground mb-4">
                  We reserve the right to modify or replace these Terms at any
                  time. If a revision is material, we will provide at least 30
                  days' notice prior to any new terms taking effect.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  9. Contact Us
                </h2>
                <p className="text-foreground mb-4">
                  If you have any questions about these Terms, please contact us
                  at support@lexa-legal.com or through our support system.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </ReactHome>
  );
}
