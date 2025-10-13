import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { Eye, EyeOff, Loader2, Mail, Lock } from "lucide-react";
import { auth } from "@/state/auth";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const authState = useStore($auth);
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
    (field: keyof typeof authState.loginForm) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      auth.handleLoginFormChange(field, e.target.value);
    };

  return (
    <form
      className={cn("flex flex-col gap-4", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-xl font-bold">Login to your account</h1>
        <p className="text-muted-foreground text-xs text-balance">
          Enter your email below to login to your account
        </p>
      </div>

      {authState.error && (
        <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-xs">
          {authState.error}
        </div>
      )}

      <div className="grid gap-3">
        <div className="grid gap-1">
          <Label htmlFor="email" className="text-xs font-semibold">
            Email
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="example@lexa.com"
              required
              value={authState.loginForm.email}
              onChange={handleInputChange("email")}
              disabled={authState.isLoading}
              className="h-10 pl-10 pr-3 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
            />
          </div>
        </div>
        <div className="grid gap-1">
          <div className="flex items-center">
            <Label htmlFor="password" className="text-xs font-semibold">
              Password
            </Label>
            <Link
              href="/auth/forgot-password"
              className="ml-auto text-xs underline-offset-4 hover:underline"
            >
              Forgot your password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              value={authState.loginForm.password}
              onChange={handleInputChange("password")}
              disabled={authState.isLoading}
              className="h-10 pl-10 pr-10 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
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
          className="w-full h-10 rounded-xl text-sm"
          disabled={
            authState.isLoading ||
            !authState.loginForm.email ||
            !authState.loginForm.password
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
      </div>
      <div className="text-center text-xs">
        Don&apos;t have an account?{" "}
        <Link href="/auth/onboard" className="underline underline-offset-4">
          Sign up
        </Link>
      </div>
    </form>
  );
}
