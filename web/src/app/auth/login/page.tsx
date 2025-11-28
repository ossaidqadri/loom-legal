import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginFormContent } from "./login-content";

export const metadata: Metadata = {
  title: "Login | Lexa",
  description:
    "Sign in to your Lexa account to access legal document management tools",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-svh items-center h-screen justify-between bg-muted- p-4 md:p-4 relative">
      <div className="absolute top-4 left-4 md:top-6 md:left-6">
        <a href="/" className="flex items-center gap-2">
          <img src="/logo-black.svg" alt="Lexa" className="h-6 w-auto" />
        </a>
      </div>
      <div className="w-full max-w-md mx-auto flex-1">
        <Suspense fallback={<div>Loading...</div>}>
          <LoginFormContent />
        </Suspense>
      </div>
    </div>
  );
}
