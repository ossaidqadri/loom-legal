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

export default function PrivacyPolicyPageContent() {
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
    <ReactHome pathname="/privacy">
      <div className={cn("px-2 md:px-4 pb-8 md:pb-12 relative")}>
        <div className="mx-auto max-w-7xl flex flex-col gap-y-10 md:gap-y-12">
          <div className="container mx-auto px-4 max-w-4xl py-12">
            <div className="mb-12 text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                Privacy Policy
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
                  Loom Legal Solutions ("us", "we", or "our") operates the Loom Legal
                  platform (the "Service"). This page informs you of our
                  policies regarding the collection, use, and disclosure of
                  personal data when you use our Service and the choices you
                  have associated with that data.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  2. Information Collection and Use
                </h2>
                <p className="text-foreground mb-4">
                  We collect several different types of information for various
                  purposes to provide and improve our Service to you. This
                  includes personal data necessary to use our Service and usage
                  data when you access the Service.
                </p>
                <h3 className="text-xl font-medium text-foreground mb-2">
                  Personal Data
                </h3>
                <p className="text-foreground mb-4">
                  While using our Service, we may ask you to provide certain
                  personally identifiable information that can be used to
                  contact or identify you. This may include your name, email
                  address, and other information.
                </p>
                <h3 className="text-xl font-medium text-foreground mb-2">
                  Usage Data
                </h3>
                <p className="text-foreground mb-4">
                  We may also collect information about how you access and use
                  the Service. This usage data may include information such as
                  your computer's Internet Protocol address, browser type,
                  browser version, and other diagnostic data.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  3. Legal Basis for Processing
                </h2>
                <p className="text-foreground mb-4">
                  We process your personal data due to a contract we have with
                  you, to provide you with our Service, or for compliance with a
                  legal obligation.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  4. Use of Data
                </h2>
                <p className="text-foreground mb-4">
                  We use the collected data for various purposes including to
                  provide and maintain our Service, to notify you about changes
                  to our Service, to provide customer support, and to monitor
                  the usage of our Service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  5. Security of Data
                </h2>
                <p className="text-foreground mb-4">
                  The security of your data is important to us, but remember
                  that no method of transmission over the Internet or method of
                  electronic storage is 100% secure. We implement appropriate
                  security measures designed to protect your personal
                  information.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  6. Service Providers
                </h2>
                <p className="text-foreground mb-4">
                  We may employ third-party companies and individuals to
                  facilitate our Service, provide the Service on our behalf, or
                  assist us in analyzing how our Service is used. These third
                  parties have access to your personal data only to perform
                  these tasks on our behalf.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  7. Disclosure of Data
                </h2>
                <p className="text-foreground mb-4">
                  We may disclose personal data in the good faith belief that
                  such action is necessary to comply with a legal obligation,
                  protect and defend our rights or property, prevent or
                  investigate possible wrongdoing in connection with the
                  Service.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  8. Data Retention
                </h2>
                <p className="text-foreground mb-4">
                  We will retain your personal data only for as long as is
                  necessary for the purposes set out in this Privacy Policy. We
                  will retain and use your personal data to the extent necessary
                  to comply with our legal obligations.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  9. Your Data Protection Rights
                </h2>
                <p className="text-foreground mb-4">
                  Depending on your location, you may have rights regarding your
                  personal data including the right to access, correct,
                  restrict, or delete your personal data. If you wish to
                  exercise these rights, please contact us.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  10. Changes to This Privacy Policy
                </h2>
                <p className="text-foreground mb-4">
                  We may update our Privacy Policy from time to time. We will
                  notify you of any changes by posting the new Privacy Policy on
                  this page and updating the "Last updated" date.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  11. Contact Us
                </h2>
                <p className="text-foreground mb-4">
                  If you have any questions about this Privacy Policy, please
                  contact us at privacy@lexa-legal.com or through our support
                  system.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </ReactHome>
  );
}
