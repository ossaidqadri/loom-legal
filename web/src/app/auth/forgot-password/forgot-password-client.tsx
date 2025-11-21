"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth.service";

export default function ForgotPasswordClient() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await authService.requestPasswordReset(email);
      setIsSuccess(true);
    } catch (err: any) {
      setError(
        err?.message || "Failed to send reset email. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    setError("");
  };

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
                <h1 className="text-3xl tracking-tight">Check your email</h1>
                <p className="text-sm text-muted-foreground mt-4">
                  We've sent password reset instructions to{" "}
                  <span className="font-medium text-foreground">{email}</span>
                </p>
              </div>

              {/* Instructions */}
              <div className="text-sm text-muted-foreground space-y-2 mt-4">
                <p>If an account exists with this email, you will receive:</p>
                <ul className="list-disc list-inside space-y-1 ml-2">
                  <li>A password reset link</li>
                  <li>The link will expire in 1 hour</li>
                </ul>
              </div>

              {/* Actions */}
              <div className="grid gap-3 mt-4">
                <Button
                  variant="outline"
                  className="w-full border-0 bg-muted/50 hover:bg-muted h-12 text-base rounded-full"
                  onClick={() => {
                    setIsSuccess(false);
                    setEmail("");
                  }}
                >
                  Try another email
                </Button>

                <div className="text-center text-sm">
                  <a
                    href="/auth/login"
                    className="underline underline-offset-4"
                  >
                    Back to login
                  </a>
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
              <h1 className="text-3xl tracking-tight">Reset your password</h1>
              <p className="text-sm text-muted-foreground mt-2">
                Enter your email address and we'll send you a link to reset
                your password
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid gap-3">
                {/* Email field */}
                <div className="grid gap-2">
                  <label
                    htmlFor="email"
                    className="text-sm text-muted-foreground font-normal"
                  >
                    Email address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="lexa@lawyer.com"
                    required
                    value={email}
                    onChange={handleInputChange}
                    disabled={isLoading}
                    className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 text-base"
                  />
                </div>

                {/* Error message */}
                {error && (
                  <div className="text-sm text-destructive text-center">
                    {error}
                  </div>
                )}

                {/* Submit button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-base rounded-full"
                  disabled={isLoading || !email}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Sending reset link...
                    </>
                  ) : (
                    "Send reset link"
                  )}
                </Button>

                {/* Back to login link */}
                <div className="text-center text-sm">
                  Remember your password?{" "}
                  <a
                    href="/auth/login"
                    className="underline underline-offset-4"
                  >
                    Back to login
                  </a>
                </div>
              </div>
            </form>

            <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary mt-2">
              By clicking continue, you agree to our{" "}
              <a href="#">Terms of Service</a> and{" "}
              <a href="#">Privacy Policy</a>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
