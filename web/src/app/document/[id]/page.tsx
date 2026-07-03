"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@nanostores/react";
import { $auth } from "@/state/auth";
import { SimpleEditor } from "@/components/tiptap-templates/simple/simple-editor";
import "@/components/tiptap-templates/simple/simple-editor.css";

export default function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const authState = useStore($auth);
  const [documentId, setDocumentId] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    params.then((p) => setDocumentId(p.id));
  }, [params]);

  useEffect(() => {
    const timeout = setTimeout(() => setIsChecking(false), 100);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (isChecking) return;
    if (!authState.user && !authState.isLoading) {
      router.push("/auth/login");
    }
  }, [authState.user, authState.isLoading, isChecking, router]);

  if (isChecking || authState.isLoading || !authState.user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="simple-editor-wrapper">
      <SimpleEditor />
    </div>
  );
}
