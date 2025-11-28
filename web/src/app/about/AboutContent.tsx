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

export default function AboutPageContent() {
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
    <ReactHome pathname="/about">
      <div className={cn("px-2 md:px-4 pb-8 md:pb-12 relative")}>
        <div className="mx-auto max-w-7xl flex flex-col gap-y-10 md:gap-y-12">
          <div className="container mx-auto px-4 max-w-4xl py-12">
            <div className="mb-12 text-center">
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                About Lexa
              </h1>
              <p className="text-muted-foreground text-lg">
                Transforming legal document management
              </p>
            </div>

            <div className="prose prose-invert max-w-none">
              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Our Mission
                </h2>
                <p className="text-foreground mb-4">
                  At Lexa, we're committed to revolutionizing the way legal
                  professionals manage, draft, review, and collaborate on
                  contracts and legal documents. Our platform combines the power
                  of artificial intelligence with the expertise of legal
                  professionals to make the legal document workflow more
                  efficient and accurate.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Who We Serve
                </h2>
                <p className="text-foreground mb-4">
                  We serve Small and Medium Enterprises (SMEs), legal
                  professionals, and small law firms across Asia and the Middle
                  East, providing them with the tools they need to efficiently
                  manage their legal contracts and documents. Our platform is
                  designed with the unique challenges of these markets in mind.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Our Technology
                </h2>
                <p className="text-foreground mb-4">
                  Lexa leverages state-of-the-art AI technology to provide
                  intelligent contract drafting, translation, and review
                  capabilities. Our platform offers features such as secure
                  document storage, e-signatures, and multi-language support. We
                  ensure all documents are stored securely in our encrypted
                  vault system with bank-level security.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Our Values
                </h2>
                <ul className="list-disc pl-6 text-foreground mb-4 space-y-2">
                  <li>
                    <span className="font-medium">Innovation:</span> We embrace
                    cutting-edge technology to solve traditional legal
                    challenges
                  </li>
                  <li>
                    <span className="font-medium">Security:</span> We prioritize
                    the protection of all legal documents and sensitive
                    information
                  </li>
                  <li>
                    <span className="font-medium">Accessibility:</span> We make
                    advanced legal tools available to SMEs and small law firms
                  </li>
                  <li>
                    <span className="font-medium">Efficiency:</span> We strive
                    to reduce the time and effort required for legal document
                    management
                  </li>
                  <li>
                    <span className="font-medium">Compliance:</span> We ensure
                    that our platform adheres to regional legal requirements and
                    standards
                  </li>
                </ul>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Our Team
                </h2>
                <p className="text-foreground mb-4">
                  Our team consists of experienced legal professionals, software
                  engineers, and AI specialists who are passionate about
                  transforming the legal industry. We combine deep legal
                  expertise with advanced technical capabilities to create
                  solutions that truly serve the needs of our users.
                </p>
              </section>

              <section className="mb-8">
                <h2 className="text-2xl font-semibold text-foreground mb-4">
                  Contact Us
                </h2>
                <p className="text-foreground mb-4">
                  Interested in learning more about Lexa? Have questions about
                  our platform? Reach out to us at contact@lexa-legal.com or
                  through our support system. We'd love to hear from you.
                </p>
              </section>
            </div>
          </div>
        </div>
      </div>
    </ReactHome>
  );
}
