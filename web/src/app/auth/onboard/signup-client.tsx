"use client";

import { useStore } from "@nanostores/react";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { $auth, auth } from "@/state/auth";

export default function SignupClientComponent() {
  const authState = useStore($auth);
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await auth.signUp();
    if (success) {
      localStorage.setItem("lexa-first-time-signup", "true");
      router.push("/home");
    }
  };

  const handleInputChange =
    (field: keyof typeof authState.onboardForm) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        auth.handleOnboardFormChange(field, e.target.value);
      };

  const passwordsMatch =
    authState.onboardForm.password === authState.onboardForm.confirmPassword;
  const isFormValid =
    authState.onboardForm.displayName &&
    authState.onboardForm.email &&
    authState.onboardForm.password &&
    authState.onboardForm.confirmPassword &&
    passwordsMatch;

  return (
    <div className="flex min-h-svh flex-col bg-white">
      {/* Top navigation bar */}
      <div className="flex items-center h-16 px-6 md:px-10 bg-white">
        <div className="text-xl">
          Lexa Lawyer
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 items-start justify-center pt-6 md:pt-8 bg-white p-6 md:p-10">
        <div className="w-full max-w-sm">
          <div className="flex flex-col gap-4">
            {/* Heading */}
            <div className="text-center">
              <h1 className="text-3xl tracking-tight">Create your account</h1>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit}>
              <div className="grid gap-3">
                {/* Error message */}
                {authState.error && (
                  <div className="bg-destructive/10 text-destructive px-4 py-2 rounded-md text-sm">
                    {authState.error}
                  </div>
                )}

                {/* Full Name field */}
                <div className="grid gap-2">
                  <label htmlFor="name" className="text-sm text-muted-foreground font-normal">
                    Full Name
                  </label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Lexa"
                    required
                    value={authState.onboardForm.displayName}
                    onChange={handleInputChange("displayName")}
                    disabled={authState.isLoading}
                    className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 text-base"
                  />
                </div>

                {/* Email field */}
                <div className="grid gap-2">
                  <label htmlFor="email" className="text-sm text-muted-foreground font-normal">
                    Email address
                  </label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="lexa@lawyer.com"
                    required
                    value={authState.onboardForm.email}
                    onChange={handleInputChange("email")}
                    disabled={authState.isLoading}
                    className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 text-base"
                  />
                </div>

                {/* Password field */}
                <div className="grid gap-2">
                  <label htmlFor="password" className="text-sm text-muted-foreground font-normal">
                    Password
                  </label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={authState.onboardForm.password}
                      onChange={handleInputChange("password")}
                      disabled={authState.isLoading}
                      className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 pr-12 text-base"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-0 top-0 h-12 px-4 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Confirm Password field */}
                <div className="grid gap-2">
                  <label htmlFor="confirm-password" className="text-sm text-muted-foreground font-normal">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={authState.onboardForm.confirmPassword}
                      onChange={handleInputChange("confirmPassword")}
                      disabled={authState.isLoading}
                      className="h-12 border-0 bg-muted/50 shadow-none focus-visible:bg-muted focus-visible:ring-0 focus-visible:border-0 pr-12 text-base"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-0 top-0 h-12 px-4 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-5 w-5" />
                      ) : (
                        <Eye className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                  {!passwordsMatch && authState.onboardForm.confirmPassword && (
                    <p className="text-sm text-destructive">
                      Passwords do not match
                    </p>
                  )}
                </div>

                {/* Create Account button */}
                <Button
                  type="submit"
                  className="w-full h-12 text-base rounded-full"
                  disabled={!isFormValid || authState.isLoading}
                >
                  {authState.isLoading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    "Continue"
                  )}
                </Button>

                {/* OR divider */}
                <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                  <span className="relative z-10 bg-white px-2 text-muted-foreground">
                    OR
                  </span>
                </div>

                {/* Google sign up button */}
                <Button
                  variant="outline"
                  className="w-full border-0 bg-muted/50 hover:bg-muted h-12 text-base rounded-full"
                  type="button"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 mr-2">
                    <path
                      d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z"
                      fill="currentColor"
                    />
                  </svg>
                  Continue with Google
                </Button>

                {/* Sign in link */}
                <div className="text-center text-sm">
                  Already have an account?{" "}
                  <a href="/auth/login" className="underline underline-offset-4">
                    Sign in
                  </a>
                </div>
              </div>
            </form>

            <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary mt-2">
              By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
              and <a href="#">Privacy Policy</a>.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
