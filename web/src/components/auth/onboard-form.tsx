"use client";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@nanostores/react";
import { $auth, auth } from "@/state/auth";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Loader2, User } from "lucide-react";

export function OnboardForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const authState = useStore($auth);
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await auth.signUp();
    if (success) {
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
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit}>
            <div className="flex flex-col gap-6">
              <div className="flex flex-col items-center text-center">
                <h1 className="text-2xl font-bold">Create your account</h1>
                <p className="text-balance text-muted-foreground">
                  Enter your details below to create your account
                </p>
              </div>

              {authState.error && (
                <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-xs">
                  {authState.error}
                </div>
              )}

              <div className="grid gap-2">
                <Label htmlFor="displayName">Full Name</Label>
                <Input
                  id="displayName"
                  type="text"
                  placeholder="Lexa Lawyer"
                  required
                  value={authState.onboardForm.displayName}
                  onChange={handleInputChange("displayName")}
                  disabled={authState.isLoading}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  value={authState.onboardForm.email}
                  onChange={handleInputChange("email")}
                  disabled={authState.isLoading}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={authState.onboardForm.password}
                      onChange={handleInputChange("password")}
                      disabled={authState.isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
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
                <div className="grid gap-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      required
                      value={authState.onboardForm.confirmPassword}
                      onChange={handleInputChange("confirmPassword")}
                      disabled={authState.isLoading}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 h-8 w-8 p-0"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      disabled={authState.isLoading}
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
              {!passwordsMatch && authState.onboardForm.confirmPassword && (
                <p className="text-xs text-destructive">Passwords do not match</p>
              )}

              <Button type="submit" className="w-full" disabled={!isFormValid || authState.isLoading}>
                {authState.isLoading ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Creating account...</>
                ) : (
                    "Create Account"
                )}
              </Button>

              <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
                <span className="relative z-10 bg-background px-2 text-muted-foreground">
                  Or continue with
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Button variant="outline" type="button">
                  <User className="h-4 w-4" />
                  <span className="sr-only">Sign up with Apple</span>
                </Button>
                <Button variant="outline" type="button">
                  <User className="h-4 w-4" />
                  <span className="sr-only">Sign up with Google</span>
                </Button>
                <Button variant="outline" type="button">
                  <User className="h-4 w-4" />
                  <span className="sr-only">Sign up with Meta</span>
                </Button>
              </div>

              <div className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link href="/auth/login" className="underline underline-offset-4 hover:text-primary">
                  Sign in
                </Link>
              </div>
            </div>
          </form>
          <div className="bg-muted relative hidden md:block">
            <Image
              src="/media/document-collaboration-cropped.webp"
              alt="Document collaboration interface"
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover dark:brightness-[0.2] dark:neutralscale"
              priority
            />
          </div>
        </CardContent>
      </Card>
      <div className="text-balance text-center text-xs text-muted-foreground">
        By clicking continue, you agree to our{" "}
        <Link href="/terms" className="underline underline-offset-4 hover:text-primary">Terms of Service</Link> and{" "}
        <Link href="/privacy" className="underline underline-offset-4 hover:text-primary">Privacy Policy</Link>.
      </div>
    </div>
  );
}