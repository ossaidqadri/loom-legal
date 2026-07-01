import { redirect } from "next/navigation";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loom Legal - Legal Document Management",
  description:
    "Professional legal document management and collaboration platform",
};

export default function RootPage() {
  redirect("/home");
}
