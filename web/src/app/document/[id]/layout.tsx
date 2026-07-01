import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Document | Loom Legal",
  description: "Edit and collaborate on legal documents",
};

export default function DocumentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
