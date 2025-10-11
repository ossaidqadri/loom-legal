import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { auth } from "@/state/auth";
import { Eye, EyeOff, Loader2, Mail, Lock, User } from "lucide-react";

export function OnboardForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const authState = useStore($auth);
  const [formData, setFormData] = useState({
    displayName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await auth.signUp(formData);
    if (success) {
      setTimeout(() => {
        window.location.href = "/home";
      }, 100);
    }
  };

  const handleInputChange =
    (field: keyof typeof formData) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const passwordsMatch = formData.password === formData.confirmPassword;
  const isFormValid =
    formData.displayName &&
    formData.email &&
    formData.password &&
    formData.confirmPassword &&
    passwordsMatch;

  return (
    <form
      className={cn("flex flex-col gap-3", className)}
      onSubmit={handleSubmit}
      {...props}
    >
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-xl font-bold">Welcome to Lexa</h1>
        <p className="text-muted-foreground text-xs text-balance">
          Let's get you started with your AI-powered workspace
        </p>
      </div>

      {authState.error && (
        <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-xs">
          {authState.error}
        </div>
      )}

      <div className="grid gap-2">
        <div className="grid gap-1">
          <Label htmlFor="displayName" className="text-xs font-semibold">
            Full Name
          </Label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="displayName"
              type="text"
              placeholder="Lexa Lawyer"
              required
              value={formData.displayName}
              onChange={handleInputChange("displayName")}
              disabled={authState.isLoading}
              className="h-9 pl-10 pr-3 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
            />
          </div>
        </div>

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
              value={formData.email}
              onChange={handleInputChange("email")}
              disabled={authState.isLoading}
              className="h-9 pl-10 pr-3 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
            />
          </div>
        </div>

        <div className="grid gap-1">
          <Label htmlFor="password" className="text-xs font-semibold">
            Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              placeholder="Create a secure password"
              value={formData.password}
              onChange={handleInputChange("password")}
              disabled={authState.isLoading}
              className="h-9 pl-10 pr-10 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => setShowPassword(!showPassword)}
              disabled={authState.isLoading}
            >
              {showPassword ? (
                <EyeOff className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
            </Button>
          </div>
        </div>

        <div className="grid gap-1">
          <Label htmlFor="confirmPassword" className="text-xs font-semibold">
            Confirm Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              id="confirmPassword"
              type={showConfirmPassword ? "text" : "password"}
              required
              placeholder="Confirm your password"
              value={formData.confirmPassword}
              onChange={handleInputChange("confirmPassword")}
              disabled={authState.isLoading}
              className={cn(
                "h-9 pl-10 pr-10 text-sm border-2 focus:border-primary shadow-sm rounded-xl",
                formData.confirmPassword &&
                  !passwordsMatch &&
                  "border-destructive focus-visible:ring-destructive",
              )}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              disabled={authState.isLoading}
            >
              {showConfirmPassword ? (
                <EyeOff className="h-3 w-3" />
              ) : (
                <Eye className="h-3 w-3" />
              )}
            </Button>
          </div>
          {formData.confirmPassword && !passwordsMatch && (
            <p className="text-xs text-destructive">Passwords do not match</p>
          )}
        </div>

        <Button
          type="submit"
          className="w-full h-9 rounded-xl text-sm mt-2"
          disabled={authState.isLoading || !isFormValid}
        >
          {authState.isLoading ? (
            <>
              <Loader2 className="mr-2 h-3 w-3 animate-spin" />
              Getting started...
            </>
          ) : (
            "Get started"
          )}
        </Button>
      </div>

      <div className="text-center text-xs mt-2">
        Already have an account?{" "}
        <a href="/auth/login" className="underline underline-offset-4">
          Sign in
        </a>
      </div>
    </form>
  );
}
