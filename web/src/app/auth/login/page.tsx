import type { Metadata } from 'next';
import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: 'Login | Lexa',
  description: 'Sign in to your Lexa account to access legal document management tools',
};

export default function LoginPage() {
  return (
    <div className="flex min-h-svh items-center h-screen justify-between bg-muted- p-4 md:p-4">
      {/* <img src="https://plus.unsplash.com/premium_photo-1749488454750-d383b818bd00?ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&q=80&w=687" className="h-full w-auto" /> */}
      <div className="w-full max-w-md mx-auto">
        <Suspense fallback={<div>Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
