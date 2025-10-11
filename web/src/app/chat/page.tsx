"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { nanoid } from "nanoid";
import { $auth } from "@/state/auth";
import { useStore } from "@nanostores/react";

export default function ChatPage() {
  const router = useRouter();
  const authState = useStore($auth);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    // Give auth state time to initialize
    const timeout = setTimeout(() => {
      setIsChecking(false);
    }, 100);

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    // Don't redirect while still checking
    if (isChecking) return;

    if (!authState.user && !authState.isLoading) {
      router.push("/auth/login");
      return;
    }

    if (authState.user) {
      // Generate a new chat ID and redirect to it
      const newChatId = nanoid();
      router.push(`/chat/${newChatId}`);
    }
  }, [authState.user, authState.isLoading, router, isChecking]);

  // Show loading while checking
  return null;
}
