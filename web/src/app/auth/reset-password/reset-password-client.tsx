"use client";

import { Loader2, Eye, EyeOff } from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authService } from "@/services/auth.service";

export default function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setError("Invalid or missing reset token");
    } else {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate passwords match
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    // Validate password length
    if (newPassword.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (newPassword.length > 128) {
      setError("Password must be less than 128 characters");
      return;
    }

    if (!token) {
      setError("Invalid or missing reset token");
      return;
    }

    setIsLoading(true);

    try {
      await authService.resetPassword(token, newPassword);
      setIsSuccess(true);
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push("/auth/login");
      }, 2000);
    } catch (err: any) {
      setError(
        err?.message ||
          "Failed to reset password. The link may have expired.",
      );
    } finally {
      setIsLoading(false);
    }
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
                <h1 className="text-3xl tracking-tight">Password reset</h1>
                <p className="text-sm text-muted-foreground mt-4">
                  Your password has been successfully reset
                </p>
              </div>

              {/* Success message */}
              <div className="text-sm text-muted-foreground text-center mt-4">
                Redirecting to login...
              </div>

              {/* Manual link */}
              <div className="text-center text-sm mt-2">
                <a
                  href="/auth/login"
                  className="underline underline-offset-4"
                >
                  Go to login now
                </a>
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
              <h1 className="text-3xl tracking-tight">Set new password</h1>
              <p className="text-sm text-muted-foreground mt-2">
                Enter your new password below
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid gap-3">
                {/* New Password field */}
                <div className="grid gap-2">
                  <label
                    htmlFor="newPassword"
                    className="text-sm text-muted-foreground font-normal"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setError("");
                      }}
                      disabled={isLoading || !token}
                      className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 pr-12 text-base"
                      minLength={8}
                      maxLength={128}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-0 top-0 h-12 px-4 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password field */}
                <div className="grid gap-2">
                  <label
                    htmlFor="confirmPassword"
                    className="text-sm text-muted-foreground font-normal"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError("");
                      }}
                      disabled={isLoading || !token}
                      className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 pr-12 text-base"
                      minLength={8}
                      maxLength={128}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-0 top-0 h-12 px-4 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Password requirements */}
                <div className="text-xs text-muted-foreground">
                  Password must be 8-128 characters long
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
                  disabled={
                    isLoading ||
                    !token ||
                    !newPassword ||
                    !confirmPassword
                  }
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Resetting password...
                    </>
                  ) : (
                    "Reset password"
                  )}
                </Button>

                {/* Back to login link */}
                <div className="text-center text-sm">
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
