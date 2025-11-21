"use client";

import { Loader2 } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { authService } from "@/services/auth.service";

export default function VerifyEmailClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setError("Invalid or missing verification token");
      setIsLoading(false);
      return;
    }

    setToken(tokenParam);

    // Automatically verify on mount
    const verifyEmail = async () => {
      try {
        await authService.verifyEmail(tokenParam);
        setIsSuccess(true);
        // Redirect to login after 3 seconds
        setTimeout(() => {
          router.push("/auth/login");
        }, 3000);
      } catch (err: any) {
        setError(
          err?.message ||
            "Failed to verify email. The link may have expired.",
        );
      } finally {
        setIsLoading(false);
      }
    };

    verifyEmail();
  }, [searchParams, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-svh flex-col bg-white">
        {/* Top navigation bar */}
        <div className="flex items-center h-16 px-6 md:px-10 bg-white">
          <a href="/" className="flex items-center gap-2">
            <img src="/logo-black.svg" alt="Lexa" className="h-6 w-auto" />
          </a>
        </div>

        {/* Main content */}
        <div className="flex flex-1 items-start justify-center pt-6 md:pt-8 bg-white p-6 md:p-10">
          <div className="w-full max-w-sm">
            <div className="flex flex-col gap-4">
              {/* Heading */}
              <div className="text-center">
                <h1 className="text-3xl tracking-tight">Verifying email</h1>
                <p className="text-sm text-muted-foreground mt-4">
                  Please wait while we verify your email address
                </p>
              </div>

              {/* Loading indicator */}
              <div className="flex justify-center mt-8">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="flex min-h-svh flex-col bg-white">
        {/* Top navigation bar */}
        <div className="flex items-center h-16 px-6 md:px-10 bg-white">
          <a href="/" className="flex items-center gap-2">
            <img src="/logo-black.svg" alt="Lexa" className="h-6 w-auto" />
          </a>
        </div>

        {/* Main content */}
        <div className="flex flex-1 items-start justify-center pt-6 md:pt-8 bg-white p-6 md:p-10">
          <div className="w-full max-w-sm">
            <div className="flex flex-col gap-4">
              {/* Heading */}
              <div className="text-center">
                <h1 className="text-3xl tracking-tight">Email verified</h1>
                <p className="text-sm text-muted-foreground mt-4">
                  Your email has been successfully verified
                </p>
              </div>

              {/* Success message */}
              <div className="text-sm text-muted-foreground text-center mt-4">
                You can now log in to your account
              </div>

              {/* Actions */}
              <div className="grid gap-3 mt-4">
                <Button
                  className="w-full h-12 text-base rounded-full"
                  onClick={() => router.push("/auth/login")}
                >
                  Continue to login
                </Button>

                <div className="text-center text-sm text-muted-foreground">
                  Redirecting automatically in a moment...
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-svh flex-col bg-white">
      {/* Top navigation bar */}
      <div className="flex items-center h-16 px-6 md:px-10 bg-white">
        <div className="text-xl">Lexa Lawyer</div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 items-start justify-center pt-6 md:pt-8 bg-white p-6 md:p-10">
        <div className="w-full max-w-sm">
          <div className="flex flex-col gap-4">
            {/* Heading */}
            <div className="text-center">
              <h1 className="text-3xl tracking-tight">
                Verification failed
              </h1>
              <p className="text-sm text-muted-foreground mt-4">{error}</p>
            </div>

            {/* Error details */}
            <div className="text-sm text-muted-foreground space-y-2 mt-4">
              <p>This could be because:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>The verification link has expired</li>
                <li>The email has already been verified</li>
                <li>The link is invalid or corrupted</li>
              </ul>
            </div>

            {/* Actions */}
            <div className="grid gap-3 mt-4">
              <Button
                variant="outline"
                className="w-full border-0 bg-muted/50 hover:bg-muted h-12 text-base rounded-full"
                onClick={() => router.push("/auth/login")}
              >
                Go to login
              </Button>

              <div className="text-center text-sm">
                Need help?{" "}
                <a href="#" className="underline underline-offset-4">
                  Contact support
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
