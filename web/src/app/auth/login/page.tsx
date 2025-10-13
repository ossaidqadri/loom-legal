"use client";

import { LoginForm } from "@/components/auth/login-form";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="relative flex flex-col gap-2 p-4 md:p-6 bg-grid-pattern">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="flex items-center gap-2 font-medium">
            <Image
              src="/logo-black.svg"
              alt="Lexa"
              width={24}
              height={24}
              className="h-6 w-auto"
            />
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs bg-background/80 backdrop-blur-sm rounded-2xl p-6 border border-border/20">
            <Suspense fallback={<div>Loading...</div>}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </div>
      <div className="bg-muted relative hidden lg:block">
        <Image
          src="/media/document-collaboration-cropped.webp"
          alt="Document collaboration interface"
          fill
          className="object-cover dark:brightness-[0.2] dark:neutralscale"
          priority
        />
      </div>
      <style jsx global>{`
        .bg-grid-pattern {
          background-image:
            linear-gradient(to right, rgb(229 231 235 / 0.6) 1px, transparent 1px),
            linear-gradient(to bottom, rgb(229 231 235 / 0.6) 1px, transparent 1px);
          background-size: 40px 40px;
        }
      `}</style>
    </div>
  );
}
