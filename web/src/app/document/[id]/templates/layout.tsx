import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Templates | Loom Legal",
  description:
    "Choose from a variety of legal document templates to get started",
};

export default function TemplatesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
