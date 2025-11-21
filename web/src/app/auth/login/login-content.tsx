"use client";

import { useStore } from "@nanostores/react";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { $auth, $loginForm, auth } from "@/state/auth";

export function LoginFormContent() {
  const authState = useStore($auth);
  const loginForm = useStore($loginForm);
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await auth.login();
    if (success) {
      const redirectTo = searchParams.get("redirect") || "/home";
      router.push(redirectTo);
    }
  };

  const handleInputChange =
    (field: keyof typeof loginForm) =>
      (e: React.ChangeEvent<HTMLInputElement>) => {
        auth.handleLoginFormChange(field, e.target.value);
      };

  return (
    <>
      <form className="md:p-4 md:p-6" onSubmit={handleSubmit}>
        <div className="flex flex-col gap-3 md:gap-4">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-medium">Welcome back</h1>
            <p className="text-balance text-muted-foreground">
              Login to your Lexa account
            </p>
          </div>

          {authState.error && (
            <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-xs">
              {authState.error}
            </div>
          )}

          <div className="grid gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="me@example.com"
              required
              value={loginForm.email}
              onChange={handleInputChange("email")}
              disabled={authState.isLoading}
            />
          </div>
          <div className="grid gap-2">
            <div className="flex items-center">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/auth/forgot-password"
                className="ml-auto text-sm underline-offset-2 hover:underline"
              >
                Forgot your password?
              </Link>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                placeholder="****"
                value={loginForm.password}
                onChange={handleInputChange("password")}
                disabled={authState.isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                onClick={() => setShowPassword(!showPassword)}
                disabled={authState.isLoading}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <Button
            type="submit"
            className="w-full"
            disabled={
              authState.isLoading ||
              !loginForm.email ||
              !loginForm.password
            }
          >
            {authState.isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              "Login"
            )}
          </Button>
          <div className="text-center text-sm">
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/onboard"
              className="underline underline-offset-4"
            >
              Sign up
            </Link>
          </div>
        </div>
      </form>
      <div className="text-balance text-center text-xs text-muted-foreground [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:">
        By clicking continue, you agree to our{" "}
        <Link href="/terms">Terms of Service</Link> and{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </div>
    </>
  );
}
